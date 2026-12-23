import uuid
from datetime import datetime

from sqlalchemy import (
    Uuid,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    CheckConstraint,
    Index,
    func
)

from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Notification(Base):

    __tablename__ = "notifications"

    __table_args__ = (

        CheckConstraint(
            "recipient_id <> actor_id",
            name="check_no_self_notification"
        ),

        CheckConstraint(
            "(kind = 'like' AND journal_id IS NOT NULL) "
            "OR "
            "(kind = 'follow' AND journal_id IS NULL)",
            name="check_notification_kind"
        ),

        Index(
            "ix_notifications_recipient_created_at",
            "recipient_id",
            "created_at"
        ),

        Index(
            "ix_notifications_recipient_is_read",
            "recipient_id",
            "is_read"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4
    )

    recipient_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    actor_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    journal_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid,
        ForeignKey("journals.id", ondelete="CASCADE"),
        nullable=True,
        index=True
    )

    kind: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    is_read: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )