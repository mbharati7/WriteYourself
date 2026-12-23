from uuid import UUID

from pydantic import BaseModel


class PublicUserResponse(BaseModel):

    id: UUID
    name: str
    bio: str | None = None
    avatar_url: str | None = None

    followers_count: int
    following_count: int
    is_following: bool


class UserDiscoveryResponse(BaseModel):

    users: list[PublicUserResponse]
    has_more: bool