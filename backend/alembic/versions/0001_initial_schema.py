"""Initial portfolio schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-09
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "admin_users",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=120), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_admin_users_email"), "admin_users", ["email"], unique=True)

    op.create_table(
        "contact_messages",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("name", sa.String(length=140), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("subject", sa.String(length=200), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("sender_ip", sa.String(length=64), nullable=True),
        sa.Column("is_read", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_contact_messages_created_at"), "contact_messages", ["created_at"], unique=False)
    op.create_index(op.f("ix_contact_messages_email"), "contact_messages", ["email"], unique=False)

    op.create_table(
        "resume_requests",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("request_code", sa.String(length=32), nullable=False),
        sa.Column("full_name", sa.String(length=140), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("company", sa.String(length=160), nullable=False),
        sa.Column("designation", sa.String(length=140), nullable=False),
        sa.Column("purpose", sa.String(length=240), nullable=False),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("status", sa.Enum("PENDING", "APPROVED", "REJECTED", name="request_status"), nullable=False),
        sa.Column("admin_note", sa.Text(), nullable=True),
        sa.Column("requester_ip", sa.String(length=64), nullable=True),
        sa.Column("user_agent", sa.String(length=320), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("reviewed_by_id", sa.String(length=36), nullable=True),
        sa.ForeignKeyConstraint(["reviewed_by_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_resume_requests_created_at"), "resume_requests", ["created_at"], unique=False)
    op.create_index(op.f("ix_resume_requests_email"), "resume_requests", ["email"], unique=False)
    op.create_index(op.f("ix_resume_requests_request_code"), "resume_requests", ["request_code"], unique=True)
    op.create_index(op.f("ix_resume_requests_status"), "resume_requests", ["status"], unique=False)

    op.create_table(
        "resume_access_tokens",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("request_id", sa.String(length=36), nullable=False),
        sa.Column("token_hash", sa.String(length=64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("access_count", sa.Integer(), nullable=False),
        sa.Column("last_accessed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["request_id"], ["resume_requests.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_resume_access_tokens_request_id"), "resume_access_tokens", ["request_id"], unique=False)
    op.create_index(op.f("ix_resume_access_tokens_token_hash"), "resume_access_tokens", ["token_hash"], unique=True)


def downgrade() -> None:
    op.drop_index(op.f("ix_resume_access_tokens_token_hash"), table_name="resume_access_tokens")
    op.drop_index(op.f("ix_resume_access_tokens_request_id"), table_name="resume_access_tokens")
    op.drop_table("resume_access_tokens")
    op.drop_index(op.f("ix_resume_requests_status"), table_name="resume_requests")
    op.drop_index(op.f("ix_resume_requests_request_code"), table_name="resume_requests")
    op.drop_index(op.f("ix_resume_requests_email"), table_name="resume_requests")
    op.drop_index(op.f("ix_resume_requests_created_at"), table_name="resume_requests")
    op.drop_table("resume_requests")
    op.drop_index(op.f("ix_contact_messages_email"), table_name="contact_messages")
    op.drop_index(op.f("ix_contact_messages_created_at"), table_name="contact_messages")
    op.drop_table("contact_messages")
    op.drop_index(op.f("ix_admin_users_email"), table_name="admin_users")
    op.drop_table("admin_users")
