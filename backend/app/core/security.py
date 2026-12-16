import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError, InvalidHashError

from app.core.config import get_settings

_password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    hash_len=32,
    salt_len=16,
)


_DISALLOWED_ADMIN_PASSWORDS = frozenset(
    {
        "changemetoastrongpassword!123",
        "changemetostrongpassword!123",
        "changeme1234",
        "changeme!123",
        "password123",
        "password1234",
        "admin12345",
        "admin123456",
        "qwerty12345",
        "1234567890",
        "defaultpassword",
        "replace-with-strong-password",
        "sakshiportfolio#2026",
    }
)


def validate_admin_password(password: str, email: str = "") -> None:
    """Enforce minimum length and reject example/placeholder/default admin passwords."""
    if len(password) < 10:
        raise ValueError("Admin password must be at least 10 characters.")
    normalized = password.strip().lower()
    if (
        normalized in _DISALLOWED_ADMIN_PASSWORDS
        or normalized.startswith("changeme")
        or normalized.startswith("replace-with")
    ):
        raise ValueError(
            "Refusing to use an example, placeholder, or default admin password. Choose a unique strong password."
        )
    if email and normalized == email.strip().lower():
        raise ValueError("Admin password must not match the admin email address.")


def hash_password(password: str) -> str:
    return _password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _password_hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def create_admin_jwt(admin_id: str, email: str) -> tuple[str, datetime]:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload: Dict[str, Any] = {
        "sub": admin_id,
        "email": email,
        "role": "admin",
        "iat": int(now.timestamp()),
        "exp": int(expires_at.timestamp()),
        "jti": secrets.token_hex(12),
    }
    token = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return token, expires_at


def decode_admin_jwt(token: str) -> Optional[Dict[str, Any]]:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            options={"require": ["exp", "sub", "role"]},
        )
        if payload.get("role") != "admin":
            return None
        return payload
    except jwt.PyJWTError:
        return None


def generate_raw_access_token() -> str:
    """Generate a high-entropy URL-safe resume access token."""
    return secrets.token_urlsafe(48)


def hash_access_token(raw_token: str) -> str:
    """Hash a raw resume access token with SHA-256 before database storage."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_short_lived_download_signature(token_hash: str, disposition: str, expires_ts: int) -> str:
    settings = get_settings()
    message = f"{token_hash}:{disposition}:{expires_ts}".encode("utf-8")
    return hmac.new(
        settings.JWT_SECRET_KEY.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()


def verify_short_lived_download_signature(
    token_hash: str,
    disposition: str,
    expires_ts: int,
    signature: str,
) -> bool:
    now_ts = int(datetime.now(timezone.utc).timestamp())
    if expires_ts < now_ts:
        return False
    expected = create_short_lived_download_signature(token_hash, disposition, expires_ts)
    return hmac.compare_digest(expected, signature)
