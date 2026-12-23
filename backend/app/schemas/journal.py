
from datetime import datetime
from uuid import UUID
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    field_validator
)


JournalCategory = Literal[
    "Journal",
    "Shayari",
    "Poetry",
    "Music",
    "Movies",
    "Stories"
]

JournalVisibility = Literal[
    "private",
    "close_friends",
    "public"
]

JournalStatus = Literal[
    "draft",
    "published"
]


class JournalCreate(BaseModel):

    title: str = Field(
        default="Untitled Moment",
        max_length=150
    )

    content: str = Field(
        min_length=1,
        max_length=30000
    )

    category: JournalCategory = "Journal"

    visibility: JournalVisibility = "private"

    status: JournalStatus = "draft"

    @field_validator("title")
    @classmethod
    def validate_title(cls, value):
        return value.strip() or "Untitled Moment"

    @field_validator("content")
    @classmethod
    def validate_content(cls, value):

        if not value.strip():
            raise ValueError(
                "Journal content cannot be empty"
            )

        return value


class JournalUpdate(JournalCreate):

    title: str = Field(max_length=150)

    category: JournalCategory

    visibility: JournalVisibility

    status: JournalStatus


class JournalResponse(BaseModel):

    id: UUID
    user_id: UUID

    author_name: str

    title: str
    content: str

    category: JournalCategory
    visibility: JournalVisibility
    status: JournalStatus

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
