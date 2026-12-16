import base64
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import json
import time
from urllib.parse import urlparse

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.rate_limit import rate_limiter
from app.core.security import hash_access_token, hash_password
from app.database.session import get_db
from app.main import create_app
from app.models import AdminUser, Base, RequestStatus, ResumeAccessToken, ResumeRequest
from app.services.email_service import EmailSendResult, email_service
from app.services.storage_service import storage_service


@pytest.fixture()
def test_db_and_client(tmp_path, monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    vault_dir = tmp_path / "private_storage"
    vault_dir.mkdir(parents=True, exist_ok=True)
    pdf_path = vault_dir / "sakshi_gupta_resume.pdf"
    pdf_path.write_bytes(b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n")

    monkeypatch.setenv("LOCAL_PRIVATE_STORAGE_DIR", str(vault_dir))
    monkeypatch.setenv("S3_BUCKET_NAME", "")
    monkeypatch.setenv("OWNER_NOTIFICATION_EMAIL", "sakshigupta.emailcontact@gmail.com")
    monkeypatch.setenv("RESEND_WEBHOOK_SECRET", "")

    from app.core.config import get_settings

    get_settings.cache_clear()
    monkeypatch.setattr(
        storage_service,
        "read_local_resume_path",
        lambda: pdf_path if pdf_path.is_file() else None,
    )
    monkeypatch.setattr(storage_service, "resume_exists", lambda: pdf_path.is_file())

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    db = TestingSessionLocal()
    admin = AdminUser(
        email="sakshigupta8486@gmail.com",
        full_name="Sakshi Gupta",
        password_hash=hash_password("StrongTestPassword!2026"),
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.close()

    rate_limiter.reset()
    app = create_app()
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        yield TestingSessionLocal, client

    get_settings.cache_clear()


def test_health_endpoint(test_db_and_client):
    _, client = test_db_and_client
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"
    assert body["resume_available"] is True


def test_admin_endpoints_require_authentication(test_db_and_client):
    _, client = test_db_and_client
    assert client.get("/api/admin/stats").status_code == 401
    assert client.get("/api/admin/requests").status_code == 401
    assert client.post("/api/admin/requests/fake-id/approve").status_code == 401
    assert client.post("/api/admin/requests/fake-id/revoke").status_code == 401
    assert client.post("/api/admin/requests/fake-id/retry-emails").status_code == 401


def test_instant_access_actual_view_download_tracking_and_revocation(test_db_and_client, monkeypatch):
    _, client = test_db_and_client
    captured_emails = []

    monkeypatch.setattr(
        email_service,
        "send_visitor_resume_access_email",
        lambda **kwargs: (
            captured_emails.append(("visitor_access", kwargs)),
            EmailSendResult(sent=True, detail="Accepted by Resend API.", email_id="em_vis_1"),
        )[1],
    )
    monkeypatch.setattr(
        email_service,
        "notify_owner_new_request",
        lambda **kwargs: (
            captured_emails.append(("owner_request", kwargs)),
            EmailSendResult(sent=True, detail="Accepted by Resend API.", email_id="em_own_1"),
        )[1],
    )
    monkeypatch.setattr(
        email_service,
        "notify_owner_actual_resume_access",
        lambda **kwargs: (
            captured_emails.append(("owner_actual_access", kwargs)),
            EmailSendResult(sent=True, detail="Accepted by Resend API.", email_id="em_acc_1"),
        )[1],
    )
    monkeypatch.setattr(
        email_service,
        "send_rejection_email",
        lambda **kwargs: (
            captured_emails.append(("rejection", kwargs)),
            EmailSendResult(sent=True, detail="Accepted by Resend API."),
        )[1],
    )

    # 1. Submit resume request -> sends visitor access email & owner request notification (NOT actual access)
    req_res = client.post(
        "/api/resume-requests",
        json={
            "full_name": "Aarav Mehta",
            "email": "aarav.mehta@example.com",
            "company": "Acme Engineering",
            "designation": "Technical Recruiter",
            "purpose": "Evaluating candidate for SWE internship",
            "message": "Looking forward to reviewing your resume.",
        },
    )
    assert req_res.status_code == 201
    req_data = req_res.json()
    assert req_data["status"] == "APPROVED"
    assert req_data["visitor_email_sent"] is True
    assert req_data["owner_email_sent"] is True
    assert [e[0] for e in captured_emails] == ["visitor_access", "owner_request"]

    # Duplicate submission within 60s blocked
    dup_res = client.post(
        "/api/resume-requests",
        json={
            "full_name": "Aarav Mehta",
            "email": "aarav.mehta@example.com",
            "company": "Acme Engineering",
            "designation": "Technical Recruiter",
            "purpose": "Duplicate",
        },
    )
    assert dup_res.status_code == 429

    # 2. Unapproved random token denied
    assert client.get("/api/resume-access/random-guessed-token-1234567890").status_code == 403

    # 3. Verifying portal token returns URLs WITHOUT triggering actual access notification yet
    raw_token = req_data["access_token"]
    verify_res = client.get(f"/api/resume-access/{raw_token}")
    assert verify_res.status_code == 200
    verify_body = verify_res.json()
    assert [e[0] for e in captured_emails] == ["visitor_access", "owner_request"]

    # 4. Opening inline view URL records VIEW event and triggers actual access notification
    view_parsed = urlparse(verify_body["view_url"])
    view_res = client.get(f"{view_parsed.path}?{view_parsed.query}")
    assert view_res.status_code == 200
    assert view_res.headers["content-type"] == "application/pdf"
    assert [e[0] for e in captured_emails] == [
        "visitor_access",
        "owner_request",
        "owner_actual_access",
    ]
    assert captured_emails[-1][1]["event_type"] == "VIEW"

    # Rapid duplicate VIEW retry within 5s does NOT double-count or duplicate owner email
    view_retry = client.get(f"{view_parsed.path}?{view_parsed.query}")
    assert view_retry.status_code == 200
    assert len(captured_emails) == 3

    # 5. Opening download URL records DOWNLOAD event and notifies separately
    dl_parsed = urlparse(verify_body["download_url"])
    dl_res = client.get(f"{dl_parsed.path}?{dl_parsed.query}")
    assert dl_res.status_code == 200
    assert dl_res.content.startswith(b"%PDF-")
    assert len(captured_emails) == 4
    assert captured_emails[-1][1]["event_type"] == "DOWNLOAD"

    # Tampered signature denied
    tampered_query = dl_parsed.query.replace("disp=attachment", "disp=inline")
    assert client.get(f"{dl_parsed.path}?{tampered_query}").status_code == 403

    # 6. Admin inspects view/download counts, stats, and revokes access
    login_res = client.post(
        "/api/admin/login",
        json={"email": "sakshigupta8486@gmail.com", "password": "StrongTestPassword!2026"},
    )
    assert login_res.status_code == 200
    auth_headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    stats = client.get("/api/admin/stats", headers=auth_headers).json()
    assert stats["active_links"] == 1
    assert stats["total_views"] == 1
    assert stats["total_downloads"] == 1

    items = client.get("/api/admin/requests", headers=auth_headers).json()["items"]
    assert len(items) == 1
    assert items[0]["view_count"] == 1
    assert items[0]["download_count"] == 1
    assert len(items[0]["events"]) == 2
    request_id = items[0]["id"]

    # Revoke access -> token & signed URL fail immediately
    revoke_res = client.post(
        f"/api/admin/requests/{request_id}/revoke",
        json={"admin_note": "Revoked after evaluation"},
        headers=auth_headers,
    )
    assert revoke_res.status_code == 200
    assert revoke_res.json()["request"]["access_link_status"] == "REVOKED"
    assert client.get(f"/api/resume-access/{raw_token}").status_code == 403
    assert client.get(f"{dl_parsed.path}?{dl_parsed.query}").status_code == 403


def test_resend_failure_resilience_safe_retry_and_webhook_verification(test_db_and_client, monkeypatch):
    _, client = test_db_and_client

    # Simulate Resend outage during submission: access MUST still be issued!
    monkeypatch.setattr(
        email_service,
        "send_visitor_resume_access_email",
        lambda **kwargs: EmailSendResult(sent=False, detail="Resend temporary 503"),
    )
    monkeypatch.setattr(
        email_service,
        "notify_owner_new_request",
        lambda **kwargs: EmailSendResult(sent=False, detail="Resend temporary 503"),
    )

    req_res = client.post(
        "/api/resume-requests",
        json={
            "full_name": "Neha Kapoor",
            "email": "neha@example.com",
            "company": "FinTech Labs",
            "designation": "Lead Engineer",
            "purpose": "Reviewing AI portfolio",
        },
    )
    assert req_res.status_code == 201
    body = req_res.json()
    assert body["visitor_email_sent"] is False
    assert body["owner_email_sent"] is False
    # Resume access still works immediately despite email outage!
    assert client.get(f"/api/resume-access/{body['access_token']}").status_code == 200

    # Admin logs in and safely retries failed emails
    login_res = client.post(
        "/api/admin/login",
        json={"email": "sakshigupta8486@gmail.com", "password": "StrongTestPassword!2026"},
    )
    auth_headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}
    request_id = client.get("/api/admin/requests", headers=auth_headers).json()["items"][0]["id"]

    retry_calls = []
    monkeypatch.setattr(
        email_service,
        "send_visitor_resume_access_email",
        lambda **kwargs: (
            retry_calls.append("visitor"),
            EmailSendResult(sent=True, detail="Accepted by Resend API.", email_id="em_retry_vis"),
        )[1],
    )
    monkeypatch.setattr(
        email_service,
        "notify_owner_new_request",
        lambda **kwargs: (
            retry_calls.append("owner"),
            EmailSendResult(sent=True, detail="Accepted by Resend API.", email_id="em_retry_own"),
        )[1],
    )

    retry_res = client.post(f"/api/admin/requests/{request_id}/retry-emails", headers=auth_headers)
    assert retry_res.status_code == 200
    assert retry_res.json()["visitor_email_retried"] is True
    assert retry_res.json()["owner_email_retried"] is True
    assert retry_calls == ["visitor", "owner"]

    # Second retry must NOT duplicate already-delivered emails
    retry_again = client.post(f"/api/admin/requests/{request_id}/retry-emails", headers=auth_headers)
    assert retry_again.status_code == 200
    assert retry_again.json()["visitor_email_retried"] is False
    assert retry_again.json()["owner_email_retried"] is False
    assert retry_calls == ["visitor", "owner"]

    # Webhook signature verification test
    raw_secret = base64.b64encode(b"super-secret-webhook-key-32bytes").decode("utf-8")
    monkeypatch.setenv("RESEND_WEBHOOK_SECRET", f"whsec_{raw_secret}")
    from app.core.config import get_settings

    get_settings.cache_clear()

    webhook_payload = json.dumps(
        {"type": "email.bounced", "data": {"email_id": "em_retry_vis"}}
    ).encode("utf-8")
    svix_id = "msg_test_123"
    svix_ts = str(int(time.time()))
    signed = f"{svix_id}.{svix_ts}.".encode("utf-8") + webhook_payload
    sig = base64.b64encode(
        hmac.new(base64.b64decode(raw_secret), signed, hashlib.sha256).digest()
    ).decode("utf-8")

    # Bad signature rejected
    bad_wh = client.post(
        "/api/webhooks/resend",
        content=webhook_payload,
        headers={
            "svix-id": svix_id,
            "svix-timestamp": svix_ts,
            "svix-signature": "v1,invalidSignature==",
            "content-type": "application/json",
        },
    )
    assert bad_wh.status_code == 401

    # Valid signature accepted and marks bounced email honestly
    good_wh = client.post(
        "/api/webhooks/resend",
        content=webhook_payload,
        headers={
            "svix-id": svix_id,
            "svix-timestamp": svix_ts,
            "svix-signature": f"v1,{sig}",
            "content-type": "application/json",
        },
    )
    assert good_wh.status_code == 200
    updated_item = client.get("/api/admin/requests", headers=auth_headers).json()["items"][0]
    assert updated_item["webhook_delivery_status"] == "email.bounced"
    assert updated_item["visitor_email_sent"] is False


def test_expired_token_and_contact_notifications(test_db_and_client, monkeypatch):
    SessionLocal, client = test_db_and_client
    db = SessionLocal()
    req = ResumeRequest(
        request_code="REQ-2026-EXPIRED",
        full_name="Expired Visitor",
        email="expired@example.com",
        company="Old Corp",
        designation="Recruiter",
        purpose="Expired check",
        status=RequestStatus.APPROVED,
        access_link_issued=True,
    )
    db.add(req)
    db.flush()
    raw_expired = "expired-token-value-12345678901234567890"
    db.add(
        ResumeAccessToken(
            request_id=req.id,
            token_hash=hash_access_token(raw_expired),
            expires_at=datetime.now(timezone.utc) - timedelta(hours=1),
        )
    )
    db.commit()
    db.close()

    assert client.get(f"/api/resume-access/{raw_expired}").status_code == 403

    # Contact form sends both owner alert and visitor confirmation
    contact_calls = []
    monkeypatch.setattr(
        email_service,
        "notify_owner_contact_message",
        lambda **kwargs: (
            contact_calls.append("owner"),
            EmailSendResult(sent=True, detail="Accepted by Resend API."),
        )[1],
    )
    monkeypatch.setattr(
        email_service,
        "send_contact_confirmation_email",
        lambda **kwargs: (
            contact_calls.append("visitor"),
            EmailSendResult(sent=True, detail="Accepted by Resend API."),
        )[1],
    )
    contact_res = client.post(
        "/api/contact",
        json={
            "name": "Priya Sharma",
            "email": "priya@example.com",
            "subject": "Speaking Invitation",
            "message": "We would love to invite you to speak at our upcoming tech meetup.",
        },
    )
    assert contact_res.status_code == 201
    body = contact_res.json()
    assert body["owner_email_sent"] is True
    assert body["visitor_email_sent"] is True
    assert contact_calls == ["owner", "visitor"]


def test_production_guard_rejects_sqlite_and_weak_jwt(monkeypatch):
    from app.core.config import get_settings

    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///./portfolio.db")
    monkeypatch.setenv("JWT_SECRET_KEY", "dev-only-insecure-secret-change-in-production-32chars")
    get_settings.cache_clear()

    app = create_app()
    with pytest.raises(RuntimeError, match="SQLite"):
        with TestClient(app):
            pass

    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://user:pass@db.example.com:5432/app")
    monkeypatch.setenv("JWT_SECRET_KEY", "a-very-strong-random-production-secret-key-48-chars-long")
    monkeypatch.setenv("ADMIN_INITIAL_PASSWORD", "ChangeMeToAStrongPassword!123")
    get_settings.cache_clear()

    app_bad_pw = create_app()
    with pytest.raises(RuntimeError, match="ADMIN_INITIAL_PASSWORD"):
        with TestClient(app_bad_pw):
            pass

    get_settings.cache_clear()


def test_seed_admin_rejects_placeholder_and_short_passwords(tmp_path, monkeypatch):
    import seed_admin
    from app.core.config import get_settings
    from app.core.security import validate_admin_password, verify_password

    for bad in (
        "short123",
        "ChangeMeToAStrongPassword!123",
        "changeme12345",
        "password123",
        "SakshiPortfolio#2026",
        "sakshigupta8486@gmail.com",
    ):
        with pytest.raises(ValueError):
            validate_admin_password(bad, email="sakshigupta8486@gmail.com")

    temp_db = tmp_path / "seed_test.db"
    test_engine = create_engine(f"sqlite:///{temp_db.as_posix()}", connect_args={"check_same_thread": False})
    TestSession = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

    monkeypatch.setattr(seed_admin, "engine", test_engine)
    monkeypatch.setattr(seed_admin, "SessionLocal", TestSession)
    monkeypatch.setenv("ADMIN_EMAIL", "sakshigupta8486@gmail.com")
    get_settings.cache_clear()

    # Rejects .env.example placeholder password
    monkeypatch.setenv("ADMIN_INITIAL_PASSWORD", "ChangeMeToAStrongPassword!123")
    assert seed_admin.main() == 1

    # Accepts unique strong password
    monkeypatch.setenv("ADMIN_INITIAL_PASSWORD", "UniqueProductionPass!9482")
    assert seed_admin.main() == 0

    db = TestSession()
    user = db.query(AdminUser).filter(AdminUser.email == "sakshigupta8486@gmail.com").first()
    assert user is not None
    assert verify_password("UniqueProductionPass!9482", user.password_hash) is True
    db.close()
    get_settings.cache_clear()


def test_vercel_render_cors_preflight_and_proxy_headers(monkeypatch):
    from app.core.config import get_settings

    monkeypatch.setenv("FRONTEND_URL", "https://sakshi-portfolio.vercel.app/")
    monkeypatch.setenv("ALLOWED_ORIGINS", "sakshi-portfolio-preview.vercel.app/some-path")
    monkeypatch.setenv("ALLOWED_ORIGIN_REGEX", r"https://sakshi-portfolio-.*\.vercel\.app")
    get_settings.cache_clear()

    settings = get_settings()
    assert "https://sakshi-portfolio.vercel.app" in settings.cors_origins
    assert "https://sakshi-portfolio-preview.vercel.app" in settings.cors_origins

    app = create_app()
    with TestClient(app) as cors_client:
        preflight = cors_client.options(
            "/api/resume-requests",
            headers={
                "Origin": "https://sakshi-portfolio.vercel.app",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Content-Type",
            },
        )
        assert preflight.status_code == 200
        assert preflight.headers.get("access-control-allow-origin") == "https://sakshi-portfolio.vercel.app"

        regex_preflight = cors_client.options(
            "/api/resume-requests",
            headers={
                "Origin": "https://sakshi-portfolio-git-main.vercel.app",
                "Access-Control-Request-Method": "POST",
            },
        )
        assert regex_preflight.status_code == 200
        assert (
            regex_preflight.headers.get("access-control-allow-origin")
            == "https://sakshi-portfolio-git-main.vercel.app"
        )

    get_settings.cache_clear()


def test_forwarded_proxy_headers_on_signed_resume_urls(test_db_and_client, monkeypatch):
    _, client = test_db_and_client
    monkeypatch.setattr(
        email_service,
        "send_visitor_resume_access_email",
        lambda **kwargs: EmailSendResult(sent=True, detail="Accepted by Resend API."),
    )
    monkeypatch.setattr(
        email_service,
        "notify_owner_new_request",
        lambda **kwargs: EmailSendResult(sent=True, detail="Accepted by Resend API."),
    )

    req_res = client.post(
        "/api/resume-requests",
        json={
            "full_name": "Rohan Verma",
            "email": "rohan@example.com",
            "company": "Cloud Systems",
            "designation": "Engineering Manager",
            "purpose": "Evaluating candidate profile",
        },
    )
    assert req_res.status_code == 201
    token = req_res.json()["access_token"]

    verify_res = client.get(
        f"/api/resume-access/{token}",
        headers={
            "x-forwarded-proto": "https,http",
            "x-forwarded-host": "sakshi-portfolio-api.onrender.com,internal",
        },
    )
    assert verify_res.status_code == 200
    body = verify_res.json()
    assert body["view_url"].startswith("https://sakshi-portfolio-api.onrender.com/api/resume-access/file?")
    assert body["download_url"].startswith("https://sakshi-portfolio-api.onrender.com/api/resume-access/file?")
