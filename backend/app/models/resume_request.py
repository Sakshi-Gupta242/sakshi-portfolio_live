import enum
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class RequestStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class AdminUser(Base):
    __tablename__ = "admin_users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False, default="Sakshi Gupta")
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    last_login_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class ResumeRequest(Base):
    __tablename__ = "resume_requests"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    request_code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(140), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    company: Mapped[str] = mapped_column(String(160), nullable=False)
    designation: Mapped[str] = mapped_column(String(140), nullable=False)
    purpose: Mapped[str] = mapped_column(String(240), nullable=False)
    message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[RequestStatus] = mapped_column(
        Enum(RequestStatus, name="request_status"),
        nullable=False,
        default=RequestStatus.PENDING,
        index=True,
    )
    admin_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    access_link_issued: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visitor_email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visitor_email_status: Mapped[Optional[str]] = mapped_column(String(240), nullable=True)
    visitor_email_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    owner_email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    owner_email_status: Mapped[Optional[str]] = mapped_column(String(240), nullable=True)
    owner_email_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    webhook_delivery_status: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    requester_ip: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    reviewed_by_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("admin_users.id", ondelete="SET NULL"),
        nullable=True,
    )

    access_tokens: Mapped[List["ResumeAccessToken"]] = relationship(
        "ResumeAccessToken",
        back_populates="resume_request",
        cascade="all, delete-orphan",
        order_by="ResumeAccessToken.created_at.desc()",
    )
    access_events: Mapped[List["ResumeAccessEvent"]] = relationship(
        "ResumeAccessEvent",
        back_populates="resume_request",
        cascade="all, delete-orphan",
        order_by="ResumeAccessEvent.created_at.desc()",
    )


class ResumeAccessToken(Base):
    __tablename__ = "resume_access_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    request_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("resume_requests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    access_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_accessed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    resume_request: Mapped[ResumeRequest] = relationship("ResumeRequest", back_populates="access_tokens")
    events: Mapped[List["ResumeAccessEvent"]] = relationship(
        "ResumeAccessEvent",
        back_populates="token",
        cascade="all, delete-orphan",
    )


class ResumeAccessEvent(Base):
    __tablename__ = "resume_access_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    request_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("resume_requests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("resume_access_tokens.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    event_type: Mapped[str] = mapped_column(String(24), nullable=False, index=True)  # VIEW or DOWNLOAD
    ip_address: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    owner_notified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    owner_email_status: Mapped[Optional[str]] = mapped_column(String(240), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)

    resume_request: Mapped[ResumeRequest] = relationship("ResumeRequest", back_populates="access_events")
    token: Mapped[ResumeAccessToken] = relationship("ResumeAccessToken", back_populates="events")


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(140), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    subject: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    sender_ip: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    owner_email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    owner_email_status: Mapped[Optional[str]] = mapped_column(String(240), nullable=True)
    visitor_email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visitor_email_status: Mapped[Optional[str]] = mapped_column(String(240), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)
