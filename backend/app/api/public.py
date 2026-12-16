from datetime import datetime, timedelta, timezone
import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import FileResponse, RedirectResponse
from sqlalchemy import or_, text
from sqlalchemy.orm import Session

from app.api.deps import get_client_ip
from app.core.config import get_settings
from app.core.rate_limit import rate_limiter
from app.core.security import verify_short_lived_download_signature
from app.database.session import get_db
from app.models import ContactMessage, RequestStatus, ResumeRequest
from app.schemas.contact import ContactCreate, ContactCreateResponse
from app.schemas.resume import (
    ResumeAccessVerifyResponse,
    ResumeRequestCreate,
    ResumeRequestCreateResponse,
)
from app.services.email_service import email_service, verify_resend_webhook_signature
from app.services.resume_service import (
    generate_request_code,
    issue_instant_resume_access,
    record_resume_access_event,
    verify_raw_resume_token,
    verify_token_hash,
)
from app.services.storage_service import storage_service

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Public"])

SUBMISSION_SUCCESS_MESSAGE = (
    "Thank you for your interest in my profile. Your private resume access link has been generated "
    "and is ready below. You can view and download my resume right away."
)


def _api_base_url(request: Request) -> str:
    proto = (request.headers.get("x-forwarded-proto") or request.url.scheme).split(",")[0].strip()
    host = (
        request.headers.get("x-forwarded-host")
        or request.headers.get("host")
        or request.url.netloc
    ).split(",")[0].strip()
    return f"{proto}://{host}/api"


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    settings = get_settings()
    return {
        "status": "ok",
        "database": "connected",
        "storage_mode": storage_service.storage_mode,
        "resume_available": storage_service.resume_exists(),
        "email_configured": settings.is_resend_configured,
    }


@router.post(
    "/resume-requests",
    response_model=ResumeRequestCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_resume_request(
    payload: ResumeRequestCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    if payload.website:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid submission.")

    settings = get_settings()
    client_ip = get_client_ip(request)
    rate_limiter.check(
        key=f"resume_req:{client_ip}",
        limit=settings.RATE_LIMIT_RESUME_REQUEST_PER_HOUR,
        window_seconds=3600,
    )

    normalized_email = str(payload.email).lower()
    duplicate_cutoff = datetime.now(timezone.utc) - timedelta(seconds=60)
    recent_duplicate = (
        db.query(ResumeRequest.id)
        .filter(
            ResumeRequest.email == normalized_email,
            ResumeRequest.company == payload.company,
            ResumeRequest.created_at >= duplicate_cutoff,
        )
        .first()
    )
    if recent_duplicate:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="A resume request with these details was just submitted. Please use your issued link or wait a minute.",
        )

    request_code = generate_request_code(db)
    record = ResumeRequest(
        request_code=request_code,
        full_name=payload.full_name,
        email=normalized_email,
        company=payload.company,
        designation=payload.designation,
        purpose=payload.purpose,
        message=payload.message,
        status=RequestStatus.APPROVED,
        access_link_issued=True,
        requester_ip=client_ip,
        user_agent=(request.headers.get("user-agent") or "")[:320],
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    record, raw_token, expires_at, ttl_hours = issue_instant_resume_access(db, req=record)
    access_path = f"/resume-access?token={raw_token}"
    access_url = f"{settings.FRONTEND_URL.rstrip('/')}{access_path}"
    expires_display = expires_at.strftime("%Y-%m-%d %H:%M UTC")

    visitor_email_res = email_service.send_visitor_resume_access_email(
        to_email=record.email,
        full_name=record.full_name,
        request_code=record.request_code,
        access_url=access_url,
        expires_at_display=expires_display,
        ttl_hours=ttl_hours,
    )

    submitted_ts = record.created_at
    if submitted_ts.tzinfo is None:
        submitted_ts = submitted_ts.replace(tzinfo=timezone.utc)
    submitted_display = submitted_ts.strftime("%Y-%m-%d %H:%M:%S UTC")

    owner_email_res = email_service.notify_owner_new_request(
        request_code=record.request_code,
        full_name=record.full_name,
        visitor_email=record.email,
        company=record.company,
        designation=record.designation,
        purpose=record.purpose,
        message=record.message,
        submitted_at=submitted_display,
        link_issuance_status=f"Issued (Active for {ttl_hours}h)",
    )

    record.visitor_email_sent = visitor_email_res.sent
    record.visitor_email_status = visitor_email_res.detail[:240]
    record.visitor_email_id = visitor_email_res.email_id
    record.owner_email_sent = owner_email_res.sent
    record.owner_email_status = owner_email_res.detail[:240]
    record.owner_email_id = owner_email_res.email_id
    db.commit()
    db.refresh(record)

    return ResumeRequestCreateResponse(
        request_code=record.request_code,
        status=record.status.value,
        message=SUBMISSION_SUCCESS_MESSAGE,
        created_at=record.created_at,
        access_token=raw_token,
        access_path=access_path,
        expires_at=expires_at,
        visitor_email_sent=record.visitor_email_sent,
        visitor_email_status=visitor_email_res.detail,
        owner_email_sent=record.owner_email_sent,
        owner_email_status=owner_email_res.detail,
    )


@router.get("/resume-access/file")
def stream_private_resume_file(
    request: Request,
    th: str = Query(..., min_length=64, max_length=64),
    disp: str = Query(..., pattern="^(inline|attachment)$"),
    exp: int = Query(...),
    sig: str = Query(..., min_length=64, max_length=64),
    db: Session = Depends(get_db),
):
    """
    Serves or redirects to the private resume PDF after verifying:
    1) Short-lived HMAC signature & expiration timestamp
    2) Database token hash exists, is unrevoked, unexpired, and linked request is APPROVED
    Also records the actual VIEW or DOWNLOAD event and triggers owner actual-access notification.
    """
    if not verify_short_lived_download_signature(th, disp, exp, sig):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Signed resume URL has expired or is invalid.",
        )

    verified = verify_token_hash(db, th)
    if not verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Resume access is unauthorized or has been revoked.",
        )

    token_record, req = verified
    if not storage_service.resume_exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file is not available in private storage.",
        )

    event_type = "DOWNLOAD" if disp == "attachment" else "VIEW"
    record_resume_access_event(
        db,
        token_record=token_record,
        req=req,
        event_type=event_type,
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    if storage_service.storage_mode == "s3_private":
        s3_url = storage_service.generate_s3_presigned_url(disposition=disp)
        return RedirectResponse(
            url=s3_url,
            status_code=status.HTTP_307_TEMPORARY_REDIRECT,
            headers={"Cache-Control": "no-store, private"},
        )

    resume_path = storage_service.read_local_resume_path()
    if not resume_path:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file is not available in private storage.",
        )

    headers = {
        "Content-Disposition": f'{disp}; filename="Sakshi_Gupta_Resume.pdf"',
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
        "Pragma": "no-cache",
        "X-Robots-Tag": "noindex, nofollow",
    }
    return FileResponse(
        path=str(resume_path),
        media_type="application/pdf",
        headers=headers,
    )


@router.get("/resume-access/{token}", response_model=ResumeAccessVerifyResponse)
def verify_resume_access(
    token: str,
    request: Request,
    db: Session = Depends(get_db),
):
    verified = verify_raw_resume_token(db, token)
    if not verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This resume access link is invalid, expired, or has been revoked.",
        )

    if not storage_service.resume_exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file is currently unavailable in private storage.",
        )

    token_record, req = verified
    view_url, download_url, ttl_seconds = storage_service.generate_signed_urls(
        token_hash=token_record.token_hash,
        api_base_prefix=_api_base_url(request),
    )

    expires_at = token_record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    return ResumeAccessVerifyResponse(
        authorized=True,
        request_code=req.request_code,
        visitor_name=req.full_name,
        company=req.company,
        expires_at=expires_at,
        view_url=view_url,
        download_url=download_url,
        url_ttl_seconds=ttl_seconds,
        storage_backend=storage_service.storage_mode,
    )


@router.post(
    "/contact",
    response_model=ContactCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_contact_message(
    payload: ContactCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    if payload.website:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid submission.")

    settings = get_settings()
    client_ip = get_client_ip(request)
    rate_limiter.check(
        key=f"contact:{client_ip}",
        limit=settings.RATE_LIMIT_CONTACT_PER_HOUR,
        window_seconds=3600,
    )

    msg = ContactMessage(
        name=payload.name,
        email=str(payload.email).lower(),
        subject=payload.subject,
        message=payload.message,
        sender_ip=client_ip,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    owner_res = email_service.notify_owner_contact_message(
        name=msg.name,
        sender_email=msg.email,
        subject=msg.subject,
        message=msg.message,
    )
    visitor_res = email_service.send_contact_confirmation_email(
        to_email=msg.email,
        name=msg.name,
        subject=msg.subject,
    )

    msg.owner_email_sent = owner_res.sent
    msg.owner_email_status = owner_res.detail[:240]
    msg.visitor_email_sent = visitor_res.sent
    msg.visitor_email_status = visitor_res.detail[:240]
    db.commit()
    db.refresh(msg)

    return ContactCreateResponse(
        id=msg.id,
        message="Thank you for reaching out. Your inquiry has been saved.",
        created_at=msg.created_at,
        owner_email_sent=msg.owner_email_sent,
        owner_email_status=owner_res.detail,
        visitor_email_sent=msg.visitor_email_sent,
        visitor_email_status=visitor_res.detail,
    )


@router.post("/webhooks/resend")
async def resend_webhook(
    request: Request,
    db: Session = Depends(get_db),
):
    settings = get_settings()
    if not settings.is_webhook_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Resend webhook secret is not configured.",
        )

    raw_body = await request.body()
    verified = verify_resend_webhook_signature(
        raw_body=raw_body,
        svix_id=request.headers.get("svix-id"),
        svix_timestamp=request.headers.get("svix-timestamp"),
        svix_signature=request.headers.get("svix-signature"),
        secret=settings.RESEND_WEBHOOK_SECRET,
    )
    if not verified:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid webhook signature.",
        )

    try:
        payload = json.loads(raw_body.decode("utf-8"))
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid JSON payload.")

    event_type = str(payload.get("type") or "")
    data = payload.get("data") or {}
    email_id = data.get("email_id")

    if email_id:
        matching = (
            db.query(ResumeRequest)
            .filter(
                or_(
                    ResumeRequest.visitor_email_id == email_id,
                    ResumeRequest.owner_email_id == email_id,
                )
            )
            .first()
        )
        if matching:
            matching.webhook_delivery_status = event_type[:80]
            if event_type in ("email.bounced", "email.delivery_failed", "email.complained"):
                if matching.visitor_email_id == email_id:
                    matching.visitor_email_sent = False
                    matching.visitor_email_status = f"Webhook reported {event_type}"
                if matching.owner_email_id == email_id:
                    matching.owner_email_sent = False
                    matching.owner_email_status = f"Webhook reported {event_type}"
            db.commit()

    logger.info("Processed verified Resend webhook event: %s", event_type)
    return {"received": True, "event_type": event_type}
