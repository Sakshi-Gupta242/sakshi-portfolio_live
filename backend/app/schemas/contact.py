from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=140)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=10, max_length=4000)
    # Honeypot anti-spam field
    website: Optional[str] = Field(default=None, max_length=200)

    @field_validator("name", "subject", mode="before")
    @classmethod
    def clean_line(cls, value: str) -> str:
        return " ".join(value.split()) if isinstance(value, str) else value

    @field_validator("message", mode="before")
    @classmethod
    def clean_body(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value


class ContactCreateResponse(BaseModel):
    id: str
    message: str
    created_at: datetime
    owner_email_sent: bool
    owner_email_status: str
    visitor_email_sent: bool
    visitor_email_status: str


class ContactMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str
    subject: str
    message: str
    is_read: bool
    owner_email_sent: bool = False
    owner_email_status: Optional[str] = None
    visitor_email_sent: bool = False
    visitor_email_status: Optional[str] = None
    created_at: datetime


class ContactListResponse(BaseModel):
    items: List[ContactMessageOut]
    total: int
