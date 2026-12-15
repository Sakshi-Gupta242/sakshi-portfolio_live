from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ResumeRequestCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=140)
    email: EmailStr
    company: str = Field(..., min_length=2, max_length=160)
    designation: str = Field(..., min_length=2, max_length=140)
    purpose: str = Field(..., min_length=3, max_length=240)
    message: Optional[str] = Field(default=None, max_length=2000)
    # Honeypot anti-spam field; legitimate visitors leave it empty.
    website: Optional[str] = Field(default=None, max_length=200)

    @field_validator("full_name", "company", "designation", "purpose", mode="before")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        if isinstance(value, str):
            return " ".join(value.split())
        return value

    @field_validator("message", mode="before")
    @classmethod
    def clean_optional_message(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class ResumeRequestCreateResponse(BaseModel):
    request_code: str
    status: str
    message: str
    created_at: datetime
    access_token: str
    access_path: str
    expires_at: datetime
    visitor_email_sent: bool
    visitor_email_status: str
    owner_email_sent: bool
    owner_email_status: str


class ResumeAccessVerifyResponse(BaseModel):
    authorized: bool
    request_code: str
    visitor_name: str
    company: str
    expires_at: datetime
    view_url: str
    download_url: str
    url_ttl_seconds: int
    storage_backend: str


class ResumeAccessEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    event_type: str
    ip_address: Optional[str]
    owner_notified: bool
    owner_email_status: Optional[str]
    created_at: datetime


class ResumeRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    request_code: str
    full_name: str
    email: str
    company: str
    designation: str
    purpose: str
    message: Optional[str]
    status: str
    admin_note: Optional[str]
    created_at: datetime
    updated_at: datetime
    reviewed_at: Optional[datetime]
    access_link_issued: bool = False
    access_link_status: str = "NOT_ISSUED"
    active_token_expires_at: Optional[datetime] = None
    access_count: int = 0
    view_count: int = 0
    download_count: int = 0
    last_accessed_at: Optional[datetime] = None
    visitor_email_sent: bool = False
    visitor_email_status: Optional[str] = None
    owner_email_sent: bool = False
    owner_email_status: Optional[str] = None
    webhook_delivery_status: Optional[str] = None
    events: List[ResumeAccessEventOut] = Field(default_factory=list)
