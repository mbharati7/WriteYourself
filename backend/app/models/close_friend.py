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


class CloseFriend(Base):

    __tablename__ = "close_friends"

    __table_args__ = (
        CheckConstraint(
            "owner_id <> friend_id",
            name="check_no_self_close_friend"
        ),
    )

    owner_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )

    friend_id: Mapped[uuid.UUID] = mapped_column(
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