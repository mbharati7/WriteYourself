from uuid import UUID

from pydantic import BaseModel


class EngagementResponse(BaseModel):
    journal_id: UUID
    like_count: int
    is_liked: bool
    is_bookmarked: bool