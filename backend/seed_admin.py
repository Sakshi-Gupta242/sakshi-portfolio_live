"""
Create or update the single portfolio admin user securely from environment variables.

Usage:
  python seed_admin.py
"""

import getpass
import os
import sys

from app.core.config import get_settings
from app.core.security import hash_password, validate_admin_password
from app.database.session import SessionLocal, engine
from app.models import AdminUser, Base


def main() -> int:
    settings = get_settings()
    Base.metadata.create_all(bind=engine)

    email = (os.getenv("ADMIN_EMAIL") or settings.ADMIN_EMAIL).strip().lower()
    password = os.getenv("ADMIN_INITIAL_PASSWORD") or settings.ADMIN_INITIAL_PASSWORD

    if not password:
        password = getpass.getpass(f"Enter admin password for {email}: ")
        confirm = getpass.getpass("Confirm admin password: ")
        if password != confirm:
            print("Passwords do not match.", file=sys.stderr)
            return 1

    try:
        validate_admin_password(password, email=email)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 1

    db = SessionLocal()
    try:
        existing = db.query(AdminUser).filter(AdminUser.email == email).first()
        if existing:
            existing.password_hash = hash_password(password)
            existing.is_active = True
            db.commit()
            print(f"Updated existing admin account: {email}")
        else:
            admin = AdminUser(
                email=email,
                full_name="Sakshi Gupta",
                password_hash=hash_password(password),
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print(f"Created admin account: {email}")
    finally:
        db.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
