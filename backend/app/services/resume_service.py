from datetime import datetime, timedelta, timezone
import secrets
from typing import Optional, Tuple

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import generate_raw_access_token, hash_access_token
from app.models import (
    AdminUser,
    RequestStatus,
    ResumeAccessEvent,
    ResumeAccessToken,
    ResumeRequest,
)
from app.schemas.resume import ResumeAccessEventOut, ResumeRequestOut
from app.services.email_service import email_service


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def generate_request_code(db: Session) -> str:
    year = datetime.now(timezone.utc).year
    for _ in range(10):
        suffix = secrets.token_hex(3).upper()
        code = f"REQ-{year}-{suffix}"
        exists = db.query(ResumeRequest.id).filter(ResumeRequest.request_code == code).first()
        if not exists:
            return code
    return f"REQ-{year}-{secrets.token_hex(5).upper()}"


def compute_link_status(req: ResumeRequest, now: Optional[datetime] = None) -> Tuple[str, Optional[datetime]]:
    now = now or datetime.now(timezone.utc)
    active_expires_at: Optional[datetime] = None
    has_revoked = False
    has_expired = False

    for token in req.access_tokens:
        if token.revoked_at is not None:
            has_revoked = True
        elif _as_utc(token.expires_at) <= now:
            has_expired = True
        elif active_expires_at is None:
            active_expires_at = _as_utc(token.expires_at)

    if req.status == RequestStatus.REJECTED:
        return "REVOKED", None
    if active_expires_at is not None:
        return "ACTIVE", active_expires_at
    if has_revoked:
        return "REVOKED", None
    if has_expired:
        return "EXPIRED", None
    return "NOT_ISSUED", None


def serialize_resume_request(req: ResumeRequest) -> ResumeRequestOut:
    now = datetime.now(timezone.utc)
    link_status, active_expires_at = compute_link_status(req, now)

    last_accessed_at: Optional[datetime] = None
    total_access_count = 0
    for token in req.access_tokens:
        total_access_count += token.access_count
        if token.last_accessed_at is not None:
            acc_utc = _as_utc(token.last_accessed_at)
            if last_accessed_at is None or acc_utc > last_accessed_at:
                last_accessed_at = acc_utc

    events_list = list(req.access_events or [])
    view_count = sum(1 for ev in events_list if ev.event_type == "VIEW")
    download_count = sum(1 for ev in events_list if ev.event_type == "DOWNLOAD")

    # Fallback if legacy tokens incremented access_count before event rows existed
    if not events_list and total_access_count > 0:
        view_count = total_access_count

    serialized_events = [
        ResumeAccessEventOut(
            id=ev.id,
            event_type=ev.event_type,
            ip_address=ev.ip_address,
            owner_notified=ev.owner_notified,
            owner_email_status=ev.owner_email_status,
            created_at=_as_utc(ev.created_at),
        )
        for ev in events_list[:15]
    ]

    return ResumeRequestOut(
        id=req.id,
        request_code=req.request_code,
        full_name=req.full_name,
        email=req.email,
        company=req.company,
        designation=req.designation,
        purpose=req.purpose,
        message=req.message,
        status=req.status.value,
        admin_note=req.admin_note,
        created_at=_as_utc(req.created_at),
        updated_at=_as_utc(req.updated_at),
        reviewed_at=_as_utc(req.reviewed_at) if req.reviewed_at else None,
        access_link_issued=req.access_link_issued or len(req.access_tokens) > 0,
        access_link_status=link_status,
        active_token_expires_at=active_expires_at,
        access_count=max(total_access_count, view_count + download_count),
        view_count=view_count,
        download_count=download_count,
        last_accessed_at=last_accessed_at,
        visitor_email_sent=req.visitor_email_sent,
        visitor_email_status=req.visitor_email_status,
        owner_email_sent=req.owner_email_sent,
        owner_email_status=req.owner_email_status,
        webhook_delivery_status=req.webhook_delivery_status,
        events=serialized_events,
    )


def revoke_active_tokens(db: Session, request_id: str) -> None:
    now = datetime.now(timezone.utc)
    active_tokens = (
        db.query(ResumeAccessToken)
        .filter(
            ResumeAccessToken.request_id == request_id,
            ResumeAccessToken.revoked_at.is_(None),
        )
        .all()
    )
    for token in active_tokens:
        token.revoked_at = now


def issue_instant_resume_access(
    db: Session,
    *,
    req: ResumeRequest,
    ttl_hours: Optional[int] = None,
) -> Tuple[ResumeRequest, str, datetime, int]:
    """Auto-issue a secure, time-limited resume access token immediately upon submission."""
    settings = get_settings()
    effective_ttl = ttl_hours or settings.RESUME_TOKEN_TTL_HOURS
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=effective_ttl)

    req.status = RequestStatus.APPROVED
    req.access_link_issued = True
    req.reviewed_at = now

    raw_token = generate_raw_access_token()
    token_record = ResumeAccessToken(
        request_id=req.id,
        token_hash=hash_access_token(raw_token),
        expires_at=expires_at,
    )
    db.add(token_record)
    db.commit()
    db.refresh(req)
    return req, raw_token, expires_at, effective_ttl


def approve_resume_request(
    db: Session,
    *,
    req: ResumeRequest,
    admin: AdminUser,
    admin_note: Optional[str] = None,
    ttl_hours: Optional[int] = None,
) -> Tuple[ResumeRequest, str, datetime, int]:
    settings = get_settings()
    effective_ttl = ttl_hours or settings.RESUME_TOKEN_TTL_HOURS
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=effective_ttl)

    revoke_active_tokens(db, req.id)

    req.status = RequestStatus.APPROVED
    req.access_link_issued = True
    req.reviewed_at = now
    req.reviewed_by_id = admin.id
    if admin_note is not None:
        req.admin_note = admin_note.strip() or None

    raw_token = generate_raw_access_token()
    token_record = ResumeAccessToken(
        request_id=req.id,
        token_hash=hash_access_token(raw_token),
        expires_at=expires_at,
    )
    db.add(token_record)
    db.commit()
    db.refresh(req)
    return req, raw_token, expires_at, effective_ttl


def reject_resume_request(
    db: Session,
    *,
    req: ResumeRequest,
    admin: AdminUser,
    admin_note: Optional[str] = None,
) -> ResumeRequest:
    now = datetime.now(timezone.utc)
    revoke_active_tokens(db, req.id)

    req.status = RequestStatus.REJECTED
    req.reviewed_at = now
    req.reviewed_by_id = admin.id
    if admin_note is not None:
        req.admin_note = admin_note.strip() or None

    db.commit()
    db.refresh(req)
    return req


def verify_raw_resume_token(db: Session, raw_token: str) -> Optional[Tuple[ResumeAccessToken, ResumeRequest]]:
    if not raw_token or len(raw_token) < 20:
        return None
    token_hash = hash_access_token(raw_token)
    return verify_token_hash(db, token_hash)


def verify_token_hash(db: Session, token_hash: str) -> Optional[Tuple[ResumeAccessToken, ResumeRequest]]:
    now = datetime.now(timezone.utc)
    token_record = (
        db.query(ResumeAccessToken)
        .filter(ResumeAccessToken.token_hash == token_hash)
        .first()
    )
    if not token_record:
        return None
    if token_record.revoked_at is not None:
        return None
    if _as_utc(token_record.expires_at) <= now:
        return None

    req = token_record.resume_request
    if req is None or req.status != RequestStatus.APPROVED:
        return None

    return token_record, req


def record_resume_access_event(
    db: Session,
    *,
    token_record: ResumeAccessToken,
    req: ResumeRequest,
    event_type: str,
    ip_address: Optional[str],
    user_agent: Optional[str],
) -> None:
    """
    Records an actual validated resume access event (VIEW or DOWNLOAD),
    deduplicating rapid browser retries (e.g., PDF byte-range or StrictMode
    double requests within 5 seconds) and suppressing duplicate owner emails
    for the same (request, event_type) within 120 seconds.
    """
    now = datetime.now(timezone.utc)
    recent_event_cutoff = now - timedelta(seconds=5)

    duplicate_burst = (
        db.query(ResumeAccessEvent)
        .filter(
            ResumeAccessEvent.token_id == token_record.id,
            ResumeAccessEvent.event_type == event_type,
            ResumeAccessEvent.created_at >= recent_event_cutoff,
        )
        .first()
    )
    if duplicate_burst:
        return

    token_record.access_count += 1
    token_record.last_accessed_at = now

    notify_cutoff = now - timedelta(seconds=120)
    recent_notification = (
        db.query(ResumeAccessEvent.id)
        .filter(
            ResumeAccessEvent.request_id == req.id,
            ResumeAccessEvent.event_type == event_type,
            ResumeAccessEvent.owner_notified.is_(True),
            ResumeAccessEvent.created_at >= notify_cutoff,
        )
        .first()
    )

    owner_notified = False
    owner_email_status = "Suppressed duplicate notification within 120s window."
    if not recent_notification:
        accessed_display = now.strftime("%Y-%m-%d %H:%M:%S UTC")
        res = email_service.notify_owner_actual_resume_access(
            request_code=req.request_code,
            full_name=req.full_name,
            visitor_email=req.email,
            company=req.company,
            designation=req.designation,
            purpose=req.purpose,
            accessed_at=accessed_display,
            event_type=event_type,
            token_status="ACTIVE",
        )
        owner_notified = res.sent
        owner_email_status = res.detail[:240]

    event_row = ResumeAccessEvent(
        request_id=req.id,
        token_id=token_record.id,
        event_type=event_type,
        ip_address=ip_address,
        user_agent=(user_agent or "")[:320],
        owner_notified=owner_notified,
        owner_email_status=owner_email_status,
        created_at=now,
    )
    db.add(event_row)
    db.commit()
