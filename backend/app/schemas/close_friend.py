from uuid import UUID

from pydantic import BaseModel


class CloseFriendResponse(BaseModel):

    id: UUID
    name: str
    bio: str | None = None