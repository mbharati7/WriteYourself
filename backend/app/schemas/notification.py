from uuid import UUID
from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class NotificationResponse(BaseModel):

    id: UUID

    kind: Literal["like", "follow"]

    actor_id: UUID

    actor_name: str

    journal_id: UUID | None = None

    journal_title: str | None = None

    is_read: bool

    created_at: datetime


class NotificationListResponse(BaseModel):

    notifications: list[NotificationResponse]

    unread_count: int

    has_more: bool