from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field

from app.schemas.resume import ResumeRequestOut


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=200)


class AdminUserOut(BaseModel):
    id: str
    email: str
    full_name: str


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    admin: AdminUserOut


class AdminActionPayload(BaseModel):
    admin_note: Optional[str] = Field(default=None, max_length=1000)
    send_email: bool = True
    ttl_hours: Optional[int] = Field(default=None, ge=1, le=720)


class AdminStatsOut(BaseModel):
    total_requests: int
    pending_requests: int
    approved_requests: int
    rejected_requests: int
    active_links: int
    revoked_links: int
    expired_links: int
    total_views: int
    total_downloads: int
    unread_contacts: int
    total_contacts: int
    storage_mode: str
    resume_available: bool
    email_configured: bool
    sender_sandbox_mode: bool
    webhook_configured: bool


class RetryEmailsResponse(BaseModel):
    request: ResumeRequestOut
    message: str
    visitor_email_retried: bool
    owner_email_retried: bool


class AdminRequestListResponse(BaseModel):
    items: List[ResumeRequestOut]
    total: int


class AdminActionResponse(BaseModel):
    request: ResumeRequestOut
    message: str
    email_sent: bool
    email_status_detail: Optional[str] = None
