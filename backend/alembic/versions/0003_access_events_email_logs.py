"""Add resume_access_events table and email delivery tracking fields

Revision ID: 0003_access_events_email_logs
Revises: 0002_instant_resume_fields
Create Date: 2026-12-15
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0003_access_events_email_logs"
down_revision: Union[str, None] = "0002_instant_resume_fields"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("resume_requests", sa.Column("visitor_email_id", sa.String(length=120), nullable=True))
    op.add_column("resume_requests", sa.Column("owner_email_id", sa.String(length=120), nullable=True))
    op.add_column("resume_requests", sa.Column("webhook_delivery_status", sa.String(length=80), nullable=True))

    op.add_column(
        "contact_messages",
        sa.Column("owner_email_sent", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column("contact_messages", sa.Column("owner_email_status", sa.String(length=240), nullable=True))
    op.add_column(
        "contact_messages",
        sa.Column("visitor_email_sent", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column("contact_messages", sa.Column("visitor_email_status", sa.String(length=240), nullable=True))

    op.create_table(
        "resume_access_events",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("request_id", sa.String(length=36), nullable=False),
        sa.Column("token_id", sa.String(length=36), nullable=False),
        sa.Column("event_type", sa.String(length=24), nullable=False),
        sa.Column("ip_address", sa.String(length=64), nullable=True),
        sa.Column("user_agent", sa.String(length=320), nullable=True),
        sa.Column("owner_notified", sa.Boolean(), nullable=False),
        sa.Column("owner_email_status", sa.String(length=240), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["request_id"], ["resume_requests.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["token_id"], ["resume_access_tokens.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_resume_access_events_created_at"), "resume_access_events", ["created_at"], unique=False)
    op.create_index(op.f("ix_resume_access_events_event_type"), "resume_access_events", ["event_type"], unique=False)
    op.create_index(op.f("ix_resume_access_events_request_id"), "resume_access_events", ["request_id"], unique=False)
    op.create_index(op.f("ix_resume_access_events_token_id"), "resume_access_events", ["token_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_resume_access_events_token_id"), table_name="resume_access_events")
    op.drop_index(op.f("ix_resume_access_events_request_id"), table_name="resume_access_events")
    op.drop_index(op.f("ix_resume_access_events_event_type"), table_name="resume_access_events")
    op.drop_index(op.f("ix_resume_access_events_created_at"), table_name="resume_access_events")
    op.drop_table("resume_access_events")

    op.drop_column("contact_messages", "visitor_email_status")
    op.drop_column("contact_messages", "visitor_email_sent")
    op.drop_column("contact_messages", "owner_email_status")
    op.drop_column("contact_messages", "owner_email_sent")

    op.drop_column("resume_requests", "webhook_delivery_status")
    op.drop_column("resume_requests", "owner_email_id")
    op.drop_column("resume_requests", "visitor_email_id")
