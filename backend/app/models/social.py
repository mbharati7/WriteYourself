import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class JournalLike(Base):
    __tablename__ = "journal_likes"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )

    journal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("journals.id", ondelete="CASCADE"),
        primary_key=True,
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class JournalBookmark(Base):
    __tablename__ = "journal_bookmarks"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )

    journal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("journals.id", ondelete="CASCADE"),
        primary_key=True,
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )