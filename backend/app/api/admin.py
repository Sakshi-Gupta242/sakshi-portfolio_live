from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, Response, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.api.deps import ADMIN_COOKIE_NAME, get_client_ip, get_current_admin
from app.core.config import get_settings
from app.core.rate_limit import rate_limiter
from app.core.security import create_admin_jwt, verify_password
from app.database.session import get_db
from app.models import AdminUser, ContactMessage, RequestStatus, ResumeAccessEvent, ResumeRequest
from app.schemas.admin import (
    AdminActionPayload,
    AdminActionResponse,
    AdminLoginRequest,
    AdminLoginResponse,
    AdminRequestListResponse,
    AdminStatsOut,
    AdminUserOut,
    RetryEmailsResponse,
)
from app.schemas.contact import ContactListResponse, ContactMessageOut
from app.services.email_service import email_service
from app.services.resume_service import (
    approve_resume_request,
    compute_link_status,
    reject_resume_request,
    serialize_resume_request,
)
from app.services.storage_service import storage_service

router = APIRouter(prefix="/admin", tags=["Admin"])

MAX_RESUME_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/login", response_model=AdminLoginResponse)
def admin_login(
    payload: AdminLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    settings = get_settings()
    client_ip = get_client_ip(request)
    rate_limiter.check(
        key=f"admin_login:{client_ip}",
        limit=settings.RATE_LIMIT_ADMIN_LOGIN_PER_15MIN,
        window_seconds=900,
    )

    email = str(payload.email).strip().lower()
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()
    if not admin or not admin.is_active or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()

    jwt_token, expires_at = create_admin_jwt(admin.id, admin.email)
    response.set_cookie(
        key=ADMIN_COOKIE_NAME,
        value=jwt_token,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="none" if settings.ENVIRONMENT == "production" else "lax",
        max_age=settings.JWT_EXPIRE_MINUTES * 60,
        path="/",
    )

    return AdminLoginResponse(
        access_token=jwt_token,
        expires_at=expires_at,
        admin=AdminUserOut(id=admin.id, email=admin.email, full_name=admin.full_name),
    )


@router.post("/logout")
def admin_logout(response: Response):
    settings = get_settings()
    response.delete_cookie(
        key=ADMIN_COOKIE_NAME,
        path="/",
        secure=settings.ENVIRONMENT == "production",
        samesite="none" if settings.ENVIRONMENT == "production" else "lax",
    )
    return {"message": "Signed out successfully."}


@router.get("/me", response_model=AdminUserOut)
def admin_me(current_admin: AdminUser = Depends(get_current_admin)):
    return AdminUserOut(
        id=current_admin.id,
        email=current_admin.email,
        full_name=current_admin.full_name,
    )


@router.get("/stats", response_model=AdminStatsOut)
def get_admin_stats(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    all_requests = (
        db.query(ResumeRequest)
        .options(selectinload(ResumeRequest.access_tokens))
        .all()
    )

    now = datetime.now(timezone.utc)
    total = len(all_requests)
    pending = 0
    approved = 0
    rejected = 0
    active_links = 0
    revoked_links = 0
    expired_links = 0

    for req in all_requests:
        if req.status == RequestStatus.PENDING:
            pending += 1
        elif req.status == RequestStatus.APPROVED:
            approved += 1
        elif req.status == RequestStatus.REJECTED:
            rejected += 1

        link_status, _ = compute_link_status(req, now)
        if link_status == "ACTIVE":
            active_links += 1
        elif link_status == "REVOKED":
            revoked_links += 1
        elif link_status == "EXPIRED":
            expired_links += 1

    total_views = db.query(ResumeAccessEvent).filter(ResumeAccessEvent.event_type == "VIEW").count()
    total_downloads = db.query(ResumeAccessEvent).filter(ResumeAccessEvent.event_type == "DOWNLOAD").count()
    unread_contacts = db.query(ContactMessage).filter(ContactMessage.is_read.is_(False)).count()
    total_contacts = db.query(ContactMessage).count()

    return AdminStatsOut(
        total_requests=total,
        pending_requests=pending,
        approved_requests=approved,
        rejected_requests=rejected,
        active_links=active_links,
        revoked_links=revoked_links,
        expired_links=expired_links,
        total_views=total_views,
        total_downloads=total_downloads,
        unread_contacts=unread_contacts,
        total_contacts=total_contacts,
        storage_mode=storage_service.storage_mode,
        resume_available=storage_service.resume_exists(),
        email_configured=settings.is_resend_configured,
        sender_sandbox_mode=settings.is_resend_sandbox_sender,
        webhook_configured=settings.is_webhook_configured,
    )


@router.get("/requests", response_model=AdminRequestListResponse)
def list_resume_requests(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    q: Optional[str] = Query(default=None, max_length=120),
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    query = db.query(ResumeRequest).options(
        selectinload(ResumeRequest.access_tokens),
        selectinload(ResumeRequest.access_events),
    )

    if status_filter and status_filter.upper() != "ALL":
        normalized = status_filter.upper()
        if normalized in ("ACTIVE", "REVOKED", "EXPIRED"):
            rows = query.order_by(ResumeRequest.created_at.desc()).all()
            items = [
                serialize_resume_request(row)
                for row in rows
                if serialize_resume_request(row).access_link_status == normalized
            ]
            if q and q.strip():
                term = q.strip().lower()
                items = [
                    it
                    for it in items
                    if term in it.full_name.lower()
                    or term in it.email.lower()
                    or term in it.company.lower()
                    or term in it.designation.lower()
                    or term in it.purpose.lower()
                    or term in it.request_code.lower()
                ]
            return AdminRequestListResponse(items=items, total=len(items))

        try:
            parsed_status = RequestStatus(normalized)
        except ValueError:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status filter.")
        query = query.filter(ResumeRequest.status == parsed_status)

    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                ResumeRequest.full_name.ilike(term),
                ResumeRequest.email.ilike(term),
                ResumeRequest.company.ilike(term),
                ResumeRequest.designation.ilike(term),
                ResumeRequest.purpose.ilike(term),
                ResumeRequest.request_code.ilike(term),
            )
        )

    rows = query.order_by(ResumeRequest.created_at.desc()).all()
    items = [serialize_resume_request(row) for row in rows]
    return AdminRequestListResponse(items=items, total=len(items))


@router.post("/requests/{request_id}/approve", response_model=AdminActionResponse)
def approve_request(
    request_id: str,
    payload: Optional[AdminActionPayload] = None,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ResumeRequest)
        .options(
            selectinload(ResumeRequest.access_tokens),
            selectinload(ResumeRequest.access_events),
        )
        .filter(ResumeRequest.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume request not found.")

    action = payload or AdminActionPayload()
    updated_req, raw_token, expires_at, ttl_hours = approve_resume_request(
        db,
        req=req,
        admin=current_admin,
        admin_note=action.admin_note,
        ttl_hours=action.ttl_hours,
    )

    settings = get_settings()
    access_url = f"{settings.FRONTEND_URL.rstrip('/')}/resume-access?token={raw_token}"

    email_sent = False
    email_detail = "Email notification skipped."
    if action.send_email:
        res = email_service.send_visitor_resume_access_email(
            to_email=updated_req.email,
            full_name=updated_req.full_name,
            request_code=updated_req.request_code,
            access_url=access_url,
            expires_at_display=expires_at.strftime("%Y-%m-%d %H:%M UTC"),
            ttl_hours=ttl_hours,
            admin_note=updated_req.admin_note,
        )
        email_sent = res.sent
        email_detail = res.detail
        updated_req.visitor_email_sent = res.sent
        updated_req.visitor_email_status = res.detail[:240]
        updated_req.visitor_email_id = res.email_id
        db.commit()
        db.refresh(updated_req)

    return AdminActionResponse(
        request=serialize_resume_request(updated_req),
        message="Secure time-limited resume access link issued.",
        email_sent=email_sent,
        email_status_detail=email_detail,
    )


@router.post("/requests/{request_id}/reject", response_model=AdminActionResponse)
def reject_request(
    request_id: str,
    payload: Optional[AdminActionPayload] = None,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ResumeRequest)
        .options(
            selectinload(ResumeRequest.access_tokens),
            selectinload(ResumeRequest.access_events),
        )
        .filter(ResumeRequest.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume request not found.")

    action = payload or AdminActionPayload(send_email=True)
    updated_req = reject_resume_request(
        db,
        req=req,
        admin=current_admin,
        admin_note=action.admin_note,
    )

    email_sent = False
    email_detail = "Rejection email not sent."
    if action.send_email:
        res = email_service.send_rejection_email(
            to_email=updated_req.email,
            full_name=updated_req.full_name,
            request_code=updated_req.request_code,
            admin_note=updated_req.admin_note,
        )
        email_sent = res.sent
        email_detail = res.detail

    return AdminActionResponse(
        request=serialize_resume_request(updated_req),
        message="Access revoked and request marked rejected.",
        email_sent=email_sent,
        email_status_detail=email_detail,
    )


@router.post("/requests/{request_id}/revoke", response_model=AdminActionResponse)
def revoke_request_access(
    request_id: str,
    payload: Optional[AdminActionPayload] = None,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    req = (
        db.query(ResumeRequest)
        .options(
            selectinload(ResumeRequest.access_tokens),
            selectinload(ResumeRequest.access_events),
        )
        .filter(ResumeRequest.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume request not found.")

    note = payload.admin_note if payload and payload.admin_note else "Access revoked by administrator."
    updated_req = reject_resume_request(db, req=req, admin=current_admin, admin_note=note)
    return AdminActionResponse(
        request=serialize_resume_request(updated_req),
        message="Resume access revoked immediately.",
        email_sent=False,
        email_status_detail="Silent revocation completed.",
    )


@router.post("/requests/{request_id}/retry-emails", response_model=RetryEmailsResponse)
def retry_failed_emails(
    request_id: str,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """
    Safely retries ONLY failed or unsent email notifications for a request.
    Already-delivered emails are never duplicated.
    If visitor_email_sent is False, issues a fresh token for the visitor email.
    """
    req = (
        db.query(ResumeRequest)
        .options(
            selectinload(ResumeRequest.access_tokens),
            selectinload(ResumeRequest.access_events),
        )
        .filter(ResumeRequest.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume request not found.")

    visitor_retried = False
    owner_retried = False
    settings = get_settings()

    if not req.visitor_email_sent and req.status == RequestStatus.APPROVED:
        req, raw_token, expires_at, ttl_hours = approve_resume_request(
            db,
            req=req,
            admin=current_admin,
            admin_note=req.admin_note,
        )
        access_url = f"{settings.FRONTEND_URL.rstrip('/')}/resume-access?token={raw_token}"
        v_res = email_service.send_visitor_resume_access_email(
            to_email=req.email,
            full_name=req.full_name,
            request_code=req.request_code,
            access_url=access_url,
            expires_at_display=expires_at.strftime("%Y-%m-%d %H:%M UTC"),
            ttl_hours=ttl_hours,
            admin_note=req.admin_note,
        )
        req.visitor_email_sent = v_res.sent
        req.visitor_email_status = v_res.detail[:240]
        req.visitor_email_id = v_res.email_id
        visitor_retried = True

    if not req.owner_email_sent:
        submitted_ts = req.created_at
        if submitted_ts.tzinfo is None:
            submitted_ts = submitted_ts.replace(tzinfo=timezone.utc)
        link_status, _ = compute_link_status(req)
        o_res = email_service.notify_owner_new_request(
            request_code=req.request_code,
            full_name=req.full_name,
            visitor_email=req.email,
            company=req.company,
            designation=req.designation,
            purpose=req.purpose,
            message=req.message,
            submitted_at=submitted_ts.strftime("%Y-%m-%d %H:%M:%S UTC"),
            link_issuance_status=link_status,
        )
        req.owner_email_sent = o_res.sent
        req.owner_email_status = o_res.detail[:240]
        req.owner_email_id = o_res.email_id
        owner_retried = True

    db.commit()
    db.refresh(req)

    if not visitor_retried and not owner_retried:
        msg = "All notifications for this request were already delivered (no duplicate emails sent)."
    else:
        msg = "Email retry processed for unsent notifications."

    return RetryEmailsResponse(
        request=serialize_resume_request(req),
        message=msg,
        visitor_email_retried=visitor_retried,
        owner_email_retried=owner_retried,
    )


@router.get("/contacts", response_model=ContactListResponse)
def list_contacts(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    rows = db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()
    items = [ContactMessageOut.model_validate(row) for row in rows]
    return ContactListResponse(items=items, total=len(items))


@router.post("/contacts/{contact_id}/read", response_model=ContactMessageOut)
def mark_contact_read(
    contact_id: str,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    row = db.query(ContactMessage).filter(ContactMessage.id == contact_id).first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found.")
    row.is_read = True
    db.commit()
    db.refresh(row)
    return ContactMessageOut.model_validate(row)


@router.post("/resume/upload")
async def upload_private_resume(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF files are accepted.")

    content = await file.read()
    if not content or len(content) > MAX_RESUME_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="PDF file must be non-empty and under 10 MB.",
        )
    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid PDF document.",
        )

    backend = storage_service.upload_resume_bytes(content)
    return {
        "message": "Private resume updated successfully.",
        "storage_mode": backend,
        "bytes": len(content),
    }
