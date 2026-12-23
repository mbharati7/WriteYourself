
from datetime import datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator
)


class UserCreate(BaseModel):

    name: str = Field(min_length=2, max_length=100)

    email: EmailStr = Field(max_length=255)

    password: str = Field(
        min_length=8,
        max_length=128
    )

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value


class UserResponse(BaseModel):

    id: UUID
    name: str
    email: EmailStr

    bio: str | None = None
    avatar_url: str | None = None

    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
