import base64
from dataclasses import dataclass
import hashlib
import hmac
import html
import logging
import time
from typing import Optional

import httpx

from app.core.config import get_settings

logger = logging.getLogger(__name__)


@dataclass
class EmailSendResult:
    sent: bool
    detail: str
    email_id: Optional[str] = None


def _wrap_editorial_email(eyebrow: str, title: str, body_html: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F4;color:#171717;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F4;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E6E1D6;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:32px 36px 20px 36px;border-bottom:1px solid #EFECE4;">
              <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#5C6488;font-weight:600;">
                {html.escape(eyebrow)}
              </p>
              <h1 style="margin:0;font-family:'Georgia','Times New Roman',serif;font-size:24px;line-height:1.3;font-weight:500;color:#171717;">
                {html.escape(title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 36px;font-size:15px;line-height:1.7;color:#2E2D2A;">
              {body_html}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px;background-color:#F5F2EB;border-top:1px solid #EFECE4;font-size:12px;line-height:1.6;color:#5C5A55;">
              <strong style="color:#171717;">Sakshi Gupta</strong> &mdash; Software Developer | AI/ML Enthusiast<br />
              Greater Noida, Uttar Pradesh, India &middot; sakshigupta8486@gmail.com
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def verify_resend_webhook_signature(
    *,
    raw_body: bytes,
    svix_id: Optional[str],
    svix_timestamp: Optional[str],
    svix_signature: Optional[str],
    secret: str,
    tolerance_seconds: int = 300,
) -> bool:
    """
    Verify Resend/Svix webhook HMAC-SHA256 signature and timestamp freshness.
    """
    if not secret or not svix_id or not svix_timestamp or not svix_signature:
        return False

    try:
        ts_int = int(svix_timestamp)
    except ValueError:
        return False

    if abs(int(time.time()) - ts_int) > tolerance_seconds:
        return False

    secret_part = secret.removeprefix("whsec_")
    try:
        secret_bytes = base64.b64decode(secret_part)
    except Exception:
        secret_bytes = secret.encode("utf-8")

    signed_content = f"{svix_id}.{svix_timestamp}.".encode("utf-8") + raw_body
    digest = hmac.new(secret_bytes, signed_content, hashlib.sha256).digest()
    expected_sig = base64.b64encode(digest).decode("utf-8")

    for candidate in svix_signature.split(" "):
        parts = candidate.split(",", 1)
        if len(parts) == 2 and parts[0] == "v1":
            if hmac.compare_digest(expected_sig, parts[1]):
                return True
    return False


class EmailService:
    RESEND_ENDPOINT = "https://api.resend.com/emails"

    def send_email(
        self,
        *,
        to_email: str,
        subject: str,
        html_body: str,
        text_body: str,
        reply_to: Optional[str] = None,
    ) -> EmailSendResult:
        settings = get_settings()
        if not settings.is_resend_configured:
            logger.info("Resend API key not configured; skipping delivery for %s", subject)
            return EmailSendResult(
                sent=False,
                detail="Resend API key is not configured. Configure RESEND_API_KEY in backend/.env.",
            )

        payload: dict = {
            "from": settings.RESEND_FROM_EMAIL,
            "to": [to_email],
            "subject": subject,
            "html": html_body,
            "text": text_body,
        }
        if reply_to:
            payload["reply_to"] = reply_to

        try:
            with httpx.Client(timeout=12.0) as client:
                response = client.post(
                    self.RESEND_ENDPOINT,
                    headers={
                        "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                        "Content-Type": "application/json",
                    },
                    json=payload,
                )
            if response.status_code in (200, 201):
                data = response.json()
                return EmailSendResult(
                    sent=True,
                    detail="Accepted by Resend API.",
                    email_id=data.get("id"),
                )

            err_msg = f"Resend API returned HTTP {response.status_code}."
            try:
                err_json = response.json()
                if isinstance(err_json, dict) and err_json.get("message"):
                    err_msg = f"Resend API error ({response.status_code}): {str(err_json['message'])[:160]}"
            except Exception:
                pass
            logger.warning("Resend delivery failed: %s", err_msg)
            return EmailSendResult(sent=False, detail=err_msg)
        except httpx.HTTPError as exc:
            logger.warning("Resend network failure: %s", type(exc).__name__)
            return EmailSendResult(sent=False, detail=f"Resend network error: {type(exc).__name__}")

    def send_visitor_resume_access_email(
        self,
        *,
        to_email: str,
        full_name: str,
        request_code: str,
        access_url: str,
        expires_at_display: str,
        ttl_hours: int,
        admin_note: Optional[str] = None,
    ) -> EmailSendResult:
        note_html = (
            f"<p style='margin:16px 0;padding:14px 16px;background:#FAF8F4;border-left:3px solid #5C6488;border-radius:4px;'>"
            f"<strong>Note from Sakshi:</strong><br/>{html.escape(admin_note)}</p>"
            if admin_note
            else ""
        )
        body_html = f"""
        <p style="margin:0 0 16px 0;">Dear {html.escape(full_name)},</p>
        <p style="margin:0 0 16px 0;">
          Thank you for requesting access to my resume (Reference ID: <strong>{html.escape(request_code)}</strong>).
          Your private resume access link is ready below.
        </p>
        {note_html}
        <p style="margin:24px 0;">
          <a href="{html.escape(access_url)}" style="display:inline-block;padding:13px 26px;background-color:#171717;color:#FAF8F4;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500;">
            View &amp; Download Resume
          </a>
        </p>
        <div style="margin:16px 0;padding:14px 16px;background:#FAF8F4;border:1px solid #E6E1D6;border-radius:8px;font-size:13px;color:#2E2D2A;">
          <p style="margin:0 0 6px 0;"><strong>How to access:</strong> Open the link above to preview my PDF resume directly in your browser or use the <em>Download PDF</em> button inside the portal.</p>
          <p style="margin:0;"><strong>Link Expiration:</strong> {html.escape(expires_at_display)} ({ttl_hours} hours from issuance).</p>
        </div>
        <p style="margin:12px 0 0 0;font-size:13px;color:#5C5A55;">
          If the button does not open, copy this URL:<br/>
          <span style="word-break:break-all;color:#5C6488;">{html.escape(access_url)}</span>
        </p>
        """
        text_body = (
            f"Dear {full_name},\n\n"
            f"Thank you for requesting access to Sakshi Gupta's resume.\n"
            f"Request Reference ID: {request_code}\n\n"
            f"View and download the resume using your private link:\n{access_url}\n\n"
            f"Instructions: Open the link to preview the PDF in your browser or click Download PDF inside the portal.\n"
            f"Expiration: {expires_at_display} ({ttl_hours} hours from issuance)\n\n"
            f"{f'Note: {admin_note}\n\n' if admin_note else ''}"
            "Best regards,\nSakshi Gupta\n"
        )
        return self.send_email(
            to_email=to_email,
            subject=f"Access Sakshi Gupta's Resume ({request_code})",
            html_body=_wrap_editorial_email("Resume Access Ready", "Private Resume Access Link", body_html),
            text_body=text_body,
        )

    # Alias preserved for admin re-issuance compatibility
    def send_approval_email(
        self,
        *,
        to_email: str,
        full_name: str,
        request_code: str,
        access_url: str,
        ttl_hours: int,
        admin_note: Optional[str] = None,
        expires_at_display: Optional[str] = None,
    ) -> EmailSendResult:
        return self.send_visitor_resume_access_email(
            to_email=to_email,
            full_name=full_name,
            request_code=request_code,
            access_url=access_url,
            expires_at_display=expires_at_display or f"{ttl_hours} hours from issuance",
            ttl_hours=ttl_hours,
            admin_note=admin_note,
        )

    def notify_owner_new_request(
        self,
        *,
        request_code: str,
        full_name: str,
        visitor_email: str,
        company: str,
        designation: str,
        purpose: str,
        message: Optional[str],
        submitted_at: str,
        link_issuance_status: str,
    ) -> EmailSendResult:
        settings = get_settings()
        admin_url = f"{settings.FRONTEND_URL.rstrip('/')}/admin"
        safe_message = (
            f"<p style='margin:16px 0 0 0;padding:14px 16px;background:#FAF8F4;border-left:3px solid #5C6488;border-radius:4px;'>"
            f"<strong>Visitor Message:</strong><br/>{html.escape(message)}</p>"
            if message
            else ""
        )
        body_html = f"""
        <p style="margin:0 0 16px 0;">A visitor submitted your portfolio resume request form and was issued a time-limited link.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="color:#6A6760;width:170px;border-bottom:1px solid #EFECE4;">Request ID</td><td style="border-bottom:1px solid #EFECE4;"><strong>{html.escape(request_code)}</strong></td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Full Name</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(full_name)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Professional Email</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(visitor_email)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Company</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(company)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Designation</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(designation)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Purpose</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(purpose)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Submitted At</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(submitted_at)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Link Issuance Status</td><td style="border-bottom:1px solid #EFECE4;"><strong>{html.escape(link_issuance_status)}</strong></td></tr>
        </table>
        {safe_message}
        <p style="margin:24px 0 0 0;">
          <a href="{html.escape(admin_url)}" style="display:inline-block;padding:12px 24px;background-color:#171717;color:#FAF8F4;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500;">
            Open Private Admin Dashboard
          </a>
        </p>
        """
        text_body = (
            f"New Resume Request – Sakshi Gupta Portfolio\n\n"
            f"Request ID: {request_code}\n"
            f"Full Name: {full_name}\n"
            f"Email: {visitor_email}\n"
            f"Company: {company}\n"
            f"Designation: {designation}\n"
            f"Purpose: {purpose}\n"
            f"Submitted At: {submitted_at}\n"
            f"Link Issuance Status: {link_issuance_status}\n"
            f"Message: {message or 'N/A'}\n\n"
            f"Admin Dashboard: {admin_url}\n"
        )
        return self.send_email(
            to_email=settings.owner_notification_email,
            subject="New Resume Request – Sakshi Gupta Portfolio",
            html_body=_wrap_editorial_email("Resume Request", "New Resume Request Received", body_html),
            text_body=text_body,
            reply_to=visitor_email,
        )

    def notify_owner_actual_resume_access(
        self,
        *,
        request_code: str,
        full_name: str,
        visitor_email: str,
        company: str,
        designation: str,
        purpose: str,
        accessed_at: str,
        event_type: str,
        token_status: str,
    ) -> EmailSendResult:
        settings = get_settings()
        admin_url = f"{settings.FRONTEND_URL.rstrip('/')}/admin"
        event_label = "PDF Download Request" if event_type == "DOWNLOAD" else "Resume Preview / View"
        body_html = f"""
        <p style="margin:0 0 16px 0;">A visitor validated their private token and accessed your resume file.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="color:#6A6760;width:170px;border-bottom:1px solid #EFECE4;">Request ID</td><td style="border-bottom:1px solid #EFECE4;"><strong>{html.escape(request_code)}</strong></td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Full Name</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(full_name)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Email Address</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(visitor_email)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Company</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(company)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Designation</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(designation)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Purpose</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(purpose)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Access Timestamp</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(accessed_at)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Access Event</td><td style="border-bottom:1px solid #EFECE4;"><strong>{html.escape(event_label)}</strong></td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Token Status</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(token_status)}</td></tr>
        </table>
        <p style="margin:24px 0 0 0;">
          <a href="{html.escape(admin_url)}" style="display:inline-block;padding:12px 24px;background-color:#171717;color:#FAF8F4;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500;">
            Inspect Access History &amp; Revoke
          </a>
        </p>
        """
        text_body = (
            f"Someone Accessed Your Resume – Sakshi Gupta\n\n"
            f"Request ID: {request_code}\n"
            f"Full Name: {full_name}\n"
            f"Email: {visitor_email}\n"
            f"Company: {company}\n"
            f"Designation: {designation}\n"
            f"Purpose: {purpose}\n"
            f"Accessed At: {accessed_at}\n"
            f"Event Type: {event_label}\n"
            f"Token Status: {token_status}\n\n"
            f"Admin Dashboard: {admin_url}\n"
        )
        return self.send_email(
            to_email=settings.owner_notification_email,
            subject="Someone Accessed Your Resume – Sakshi Gupta",
            html_body=_wrap_editorial_email("Actual Resume Access", "Someone Accessed Your Resume", body_html),
            text_body=text_body,
            reply_to=visitor_email,
        )

    def send_rejection_email(
        self,
        *,
        to_email: str,
        full_name: str,
        request_code: str,
        admin_note: Optional[str],
    ) -> EmailSendResult:
        note_html = (
            f"<p style='margin:16px 0;padding:14px 16px;background:#FAF8F4;border-left:3px solid #9A958B;border-radius:4px;'>"
            f"{html.escape(admin_note)}</p>"
            if admin_note
            else ""
        )
        body_html = f"""
        <p style="margin:0 0 16px 0;">Dear {html.escape(full_name)},</p>
        <p style="margin:0 0 16px 0;">
          Thank you for reaching out and for your interest in my background.
          At this time, access for resume request <strong>{html.escape(request_code)}</strong> has been closed or revoked.
        </p>
        {note_html}
        <p style="margin:0;font-size:14px;color:#5C5A55;">
          If you are reaching out regarding a specific role or collaboration, feel free to reply directly with additional context.
        </p>
        """
        text_body = (
            f"Dear {full_name},\n\n"
            f"Thank you for your interest in my profile. At this time, resume access for request {request_code} is unavailable.\n"
            f"{f'Note: {admin_note}\n' if admin_note else ''}\n"
            "Best regards,\nSakshi Gupta\n"
        )
        return self.send_email(
            to_email=to_email,
            subject=f"Update on Resume Request ({request_code}) — Sakshi Gupta",
            html_body=_wrap_editorial_email("Resume Request Update", "Resume Access Update", body_html),
            text_body=text_body,
        )

    def notify_owner_contact_message(
        self,
        *,
        name: str,
        sender_email: str,
        subject: str,
        message: str,
    ) -> EmailSendResult:
        settings = get_settings()
        body_html = f"""
        <p style="margin:0 0 16px 0;">You received a new inquiry from your portfolio contact form.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="color:#6A6760;width:110px;border-bottom:1px solid #EFECE4;">From</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(name)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Email</td><td style="border-bottom:1px solid #EFECE4;">{html.escape(sender_email)}</td></tr>
          <tr><td style="color:#6A6760;border-bottom:1px solid #EFECE4;">Subject</td><td style="border-bottom:1px solid #EFECE4;"><strong>{html.escape(subject)}</strong></td></tr>
        </table>
        <div style="margin:18px 0 0 0;padding:16px;background:#FAF8F4;border-radius:6px;white-space:pre-wrap;font-size:14px;color:#171717;">{html.escape(message)}</div>
        """
        text_body = (
            f"Portfolio Contact Message\n"
            f"From: {name} <{sender_email}>\n"
            f"Subject: {subject}\n\n"
            f"{message}\n"
        )
        return self.send_email(
            to_email=settings.owner_notification_email,
            subject=f"[Portfolio Inquiry] {subject}",
            html_body=_wrap_editorial_email("Portfolio Contact", "New Message Received", body_html),
            text_body=text_body,
            reply_to=sender_email,
        )

    def send_contact_confirmation_email(
        self,
        *,
        to_email: str,
        name: str,
        subject: str,
    ) -> EmailSendResult:
        body_html = f"""
        <p style="margin:0 0 16px 0;">Dear {html.escape(name)},</p>
        <p style="margin:0 0 16px 0;">
          Thank you for reaching out through my portfolio. I have received your message regarding
          <strong>{html.escape(subject)}</strong> and will get back to you shortly.
        </p>
        <p style="margin:0;font-size:14px;color:#5C5A55;">
          Best regards,<br />Sakshi Gupta
        </p>
        """
        text_body = (
            f"Dear {name},\n\n"
            f"Thank you for reaching out through my portfolio. I have received your message regarding '{subject}' and will respond shortly.\n\n"
            "Best regards,\nSakshi Gupta\n"
        )
        return self.send_email(
            to_email=to_email,
            subject=f"Thank you for reaching out — {subject}",
            html_body=_wrap_editorial_email("Message Received", "Thank You for Contacting Sakshi Gupta", body_html),
            text_body=text_body,
        )


email_service = EmailService()
