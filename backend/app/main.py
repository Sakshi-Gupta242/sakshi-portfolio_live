from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.admin import router as admin_router
from app.api.public import router as public_router
from app.core.config import get_settings
from app.core.security import validate_admin_password
from app.database.session import engine
from app.models import Base

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    if settings.ENVIRONMENT == "production":
        if settings.DATABASE_URL.startswith("sqlite"):
            raise RuntimeError(
                "Production environment cannot use local SQLite. Configure PostgreSQL DATABASE_URL."
            )
        if "dev-only-insecure-secret" in settings.JWT_SECRET_KEY or len(settings.JWT_SECRET_KEY) < 32:
            raise RuntimeError(
                "Production environment requires a strong JWT_SECRET_KEY (32+ characters)."
            )
        if settings.ADMIN_INITIAL_PASSWORD.strip():
            try:
                validate_admin_password(settings.ADMIN_INITIAL_PASSWORD, email=settings.ADMIN_EMAIL)
            except ValueError as exc:
                raise RuntimeError(f"Invalid production ADMIN_INITIAL_PASSWORD: {exc}") from exc
    elif settings.DATABASE_URL.startswith("sqlite"):
        # Ensure local dev SQLite schema exists automatically; PostgreSQL uses Alembic migrations.
        Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        docs_url="/api/docs" if settings.ENVIRONMENT != "production" else None,
        redoc_url=None,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_origin_regex=settings.ALLOWED_ORIGIN_REGEX.strip() or None,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    app.include_router(public_router, prefix="/api")
    app.include_router(admin_router, prefix="/api")

    return app


app = create_app()
