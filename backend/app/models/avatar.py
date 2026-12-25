import uuid

from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from sqlalchemy.dialects.postgresql import UUID, JSONB

from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class UserAvatar(Base):

    __tablename__ = "user_avatars"

    __table_args__ = (

        CheckConstraint(
            "jsonb_typeof(configuration) = 'object'",
            name="ck_avatar_configuration_object"
        ),

    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        unique=True
    )

    configuration: Mapped[dict] = mapped_column(
        JSONB,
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