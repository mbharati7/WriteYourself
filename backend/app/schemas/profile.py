from uuid import UUID
from datetime import datetime

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    field_validator
)


class ProfileUpdate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    name: str = Field(
        min_length=2,
        max_length=100
    )

    bio: str | None = Field(
        default=None,
        max_length=500
    )

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value


class ProfileResponse(BaseModel):

    id: UUID
    name: str
    email: str

    bio: str | None = None
    avatar_url: str | None = None

    created_at: datetime
    updated_at: datetime

    followers_count: int
    following_count: int
    close_friends_count: int