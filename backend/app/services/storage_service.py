from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import urlencode

import boto3
from botocore.client import Config
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import get_settings
from app.core.security import create_short_lived_download_signature


class PrivateResumeStorageService:
    """
    Manages private resume PDF storage.
    Uses S3-compatible private object storage (AWS S3, Cloudflare R2, Supabase S3, MinIO)
    when configured, and falls back to an isolated non-public backend vault directory
    with short-lived HMAC-signed download URLs in local development.
    """

    def _s3_client(self):
        settings = get_settings()
        kwargs: dict = {
            "service_name": "s3",
            "region_name": settings.S3_REGION or "auto",
            "aws_access_key_id": settings.S3_ACCESS_KEY_ID,
            "aws_secret_access_key": settings.S3_SECRET_ACCESS_KEY,
            "config": Config(signature_version="s3v4"),
        }
        if settings.S3_ENDPOINT_URL.strip():
            kwargs["endpoint_url"] = settings.S3_ENDPOINT_URL.strip()
        return boto3.client(**kwargs)

    @property
    def storage_mode(self) -> str:
        return "s3_private" if get_settings().is_s3_configured else "local_private_vault"

    @property
    def local_resume_path(self) -> Path:
        settings = get_settings()
        return Path(settings.LOCAL_PRIVATE_STORAGE_DIR) / settings.LOCAL_RESUME_FILENAME

    def resume_exists(self) -> bool:
        settings = get_settings()
        if settings.is_s3_configured:
            try:
                client = self._s3_client()
                client.head_object(
                    Bucket=settings.S3_BUCKET_NAME,
                    Key=settings.S3_RESUME_OBJECT_KEY,
                )
                return True
            except (BotoCoreError, ClientError):
                return False
        return self.local_resume_path.is_file()

    def upload_resume_bytes(self, content: bytes) -> str:
        settings = get_settings()
        if settings.is_s3_configured:
            client = self._s3_client()
            client.put_object(
                Bucket=settings.S3_BUCKET_NAME,
                Key=settings.S3_RESUME_OBJECT_KEY,
                Body=content,
                ContentType="application/pdf",
            )
            return "s3_private"

        target_dir = Path(settings.LOCAL_PRIVATE_STORAGE_DIR)
        target_dir.mkdir(parents=True, exist_ok=True)
        self.local_resume_path.write_bytes(content)
        return "local_private_vault"

    def generate_s3_presigned_url(self, *, disposition: str) -> str:
        settings = get_settings()
        ttl = settings.SIGNED_URL_TTL_SECONDS
        filename = "Sakshi_Gupta_Resume.pdf"
        client = self._s3_client()
        return client.generate_presigned_url(
            "get_object",
            Params={
                "Bucket": settings.S3_BUCKET_NAME,
                "Key": settings.S3_RESUME_OBJECT_KEY,
                "ResponseContentType": "application/pdf",
                "ResponseContentDisposition": f'{disposition}; filename="{filename}"',
            },
            ExpiresIn=ttl,
        )

    def generate_signed_urls(self, *, token_hash: str, api_base_prefix: str = "/api") -> tuple[str, str, int]:
        """
        Return (view_url, download_url, ttl_seconds) routed through the FastAPI
        signed-stream endpoint so every view and download is validated and tracked
        against revocation/expiry in real time.
        """
        settings = get_settings()
        ttl = settings.SIGNED_URL_TTL_SECONDS

        expires_ts = int((datetime.now(timezone.utc) + timedelta(seconds=ttl)).timestamp())
        view_sig = create_short_lived_download_signature(token_hash, "inline", expires_ts)
        dl_sig = create_short_lived_download_signature(token_hash, "attachment", expires_ts)

        base = api_base_prefix.rstrip("/")
        view_qs = urlencode({"th": token_hash, "disp": "inline", "exp": expires_ts, "sig": view_sig})
        dl_qs = urlencode({"th": token_hash, "disp": "attachment", "exp": expires_ts, "sig": dl_sig})
        return (
            f"{base}/resume-access/file?{view_qs}",
            f"{base}/resume-access/file?{dl_qs}",
            ttl,
        )

    def read_local_resume_path(self) -> Optional[Path]:
        path = self.local_resume_path
        return path if path.is_file() else None


storage_service = PrivateResumeStorageService()
