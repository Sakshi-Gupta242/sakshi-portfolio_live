from functools import lru_cache
from pathlib import Path
from typing import List
from urllib.parse import urlparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


def _normalize_origin(raw: str) -> str:
    cleaned = raw.strip().strip("'\"")
    if not cleaned:
        return ""
    if not cleaned.startswith(("http://", "https://")):
        scheme = "http" if cleaned.startswith(("localhost", "127.0.0.1")) else "https"
        cleaned = f"{scheme}://{cleaned}"
    parsed = urlparse(cleaned)
    if not parsed.scheme or not parsed.netloc:
        return ""
    return f"{parsed.scheme}://{parsed.netloc}".rstrip("/")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "Sakshi Gupta Portfolio API"
    ENVIRONMENT: str = "development"
    FRONTEND_URL: str = "http://localhost:5173"
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    ALLOWED_ORIGIN_REGEX: str = ""

    DATABASE_URL: str = f"sqlite:///{(BACKEND_ROOT / 'portfolio.db').as_posix()}"

    JWT_SECRET_KEY: str = "dev-only-insecure-secret-change-in-production-32chars"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 480

    ADMIN_EMAIL: str = "sakshigupta8486@gmail.com"
    ADMIN_INITIAL_PASSWORD: str = ""

    RESUME_TOKEN_TTL_HOURS: int = 72
    SIGNED_URL_TTL_SECONDS: int = 300
    LOCAL_PRIVATE_STORAGE_DIR: str = str(BACKEND_ROOT / "private_storage")
    LOCAL_RESUME_FILENAME: str = "sakshi_gupta_resume.pdf"

    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = "Sakshi Gupta Portfolio <onboarding@resend.dev>"
    RESEND_WEBHOOK_SECRET: str = ""
    OWNER_NOTIFICATION_EMAIL: str = "sakshigupta.emailcontact@gmail.com"
    PORTFOLIO_OWNER_EMAIL: str = ""

    S3_BUCKET_NAME: str = ""
    S3_REGION: str = "ap-south-1"
    S3_ENDPOINT_URL: str = ""
    S3_ACCESS_KEY_ID: str = ""
    S3_SECRET_ACCESS_KEY: str = ""
    S3_RESUME_OBJECT_KEY: str = "private/sakshi_gupta_resume.pdf"

    RATE_LIMIT_RESUME_REQUEST_PER_HOUR: int = 5
    RATE_LIMIT_CONTACT_PER_HOUR: int = 8
    RATE_LIMIT_ADMIN_LOGIN_PER_15MIN: int = 10

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if not value:
            return f"sqlite:///{(BACKEND_ROOT / 'portfolio.db').as_posix()}"
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://") and "+" not in value.split("://", 1)[0]:
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def cors_origins(self) -> List[str]:
        origins: List[str] = []
        for entry in self.ALLOWED_ORIGINS.split(","):
            normalized = _normalize_origin(entry)
            if normalized and normalized not in origins:
                origins.append(normalized)
        frontend = _normalize_origin(self.FRONTEND_URL)
        if frontend and frontend not in origins:
            origins.append(frontend)
        return origins

    @property
    def is_s3_configured(self) -> bool:
        return bool(
            self.S3_BUCKET_NAME.strip()
            and self.S3_ACCESS_KEY_ID.strip()
            and self.S3_SECRET_ACCESS_KEY.strip()
        )

    @property
    def owner_notification_email(self) -> str:
        return (
            self.OWNER_NOTIFICATION_EMAIL.strip()
            or self.PORTFOLIO_OWNER_EMAIL.strip()
            or self.ADMIN_EMAIL.strip()
            or "sakshigupta.emailcontact@gmail.com"
        )

    @property
    def is_resend_configured(self) -> bool:
        return bool(
            self.RESEND_API_KEY.strip()
            and not self.RESEND_API_KEY.startswith("re_your_")
            and self.RESEND_FROM_EMAIL.strip()
        )

    @property
    def is_resend_sandbox_sender(self) -> bool:
        return "onboarding@resend.dev" in self.RESEND_FROM_EMAIL.lower()

    @property
    def is_webhook_configured(self) -> bool:
        return bool(self.RESEND_WEBHOOK_SECRET.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
