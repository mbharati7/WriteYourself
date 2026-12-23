
import uuid
from datetime import datetime

from sqlalchemy import (
    String,
    Text,
    DateTime,
    Uuid,
    ForeignKey,
    CheckConstraint,
    func
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship
)

from app.database import Base
from app.models.user import User


class Journal(Base):

    __tablename__ = "journals"

    __table_args__ = (
        CheckConstraint(
            "visibility IN ('private', 'close_friends', 'public')",
            name="ck_journals_visibility"
        ),

        CheckConstraint(
            "status IN ('draft', 'published')",
            name="ck_journals_status"
        ),

        CheckConstraint(
            "category IN ('Journal', 'Shayari', 'Poetry', 'Music', 'Movies', 'Stories')",
            name="ck_journals_category"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    category: Mapped[str] = mapped_column(
        String(30),
        default="Journal",
        nullable=False
    )

    visibility: Mapped[str] = mapped_column(
        String(20),
        default="private",
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="draft",
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    author: Mapped[User] = relationship(
        "User",
        lazy="joined"
    )

    @property
    def author_name(self):
        return self.author.name
