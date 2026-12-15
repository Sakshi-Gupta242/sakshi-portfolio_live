"""Add instant resume issuance and email tracking columns

Revision ID: 0002_instant_resume_fields
Revises: 0001_initial_schema
Create Date: 2026-12-15
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0002_instant_resume_fields"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "resume_requests",
        sa.Column("access_link_issued", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "resume_requests",
        sa.Column("visitor_email_sent", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "resume_requests",
        sa.Column("visitor_email_status", sa.String(length=240), nullable=True),
    )
    op.add_column(
        "resume_requests",
        sa.Column("owner_email_sent", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "resume_requests",
        sa.Column("owner_email_status", sa.String(length=240), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("resume_requests", "owner_email_status")
    op.drop_column("resume_requests", "owner_email_sent")
    op.drop_column("resume_requests", "visitor_email_status")
    op.drop_column("resume_requests", "visitor_email_sent")
    op.drop_column("resume_requests", "access_link_issued")
