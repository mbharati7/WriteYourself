import uuid
from datetime import datetime

from sqlalchemy import (
    Uuid,
    ForeignKey,
    DateTime,
    CheckConstraint,
    func
)

from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class UserFollow(Base):
    __tablename__ = "user_follows"

    __table_args__ = (
        CheckConstraint(
            "follower_id <> followed_id",
            name="check_no_self_follow"
        ),
    )

    follower_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )

    followed_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )