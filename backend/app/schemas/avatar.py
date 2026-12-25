from datetime import datetime
from typing import Literal
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field


class AvatarConfiguration(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        strict=True
    )

    version: Literal[1] = 1

    style: Literal[
        "toon-head",
        "avataaars",
        "adventurer"
    ] = "toon-head"

    seed: str = Field(
        default_factory=lambda: uuid4().hex,
        pattern=r"^[a-f0-9]{32}$"
    )

    hair_style: Literal[
        "short", "long", "curly",
        "wavy", "bun", "bob"
    ] = "short"

    hair_color: Literal[
        "black", "brown", "blonde",
        "red", "pink", "purple", "silver"
    ] = "black"

    skin_tone: Literal[
        "fair", "light", "medium",
        "tan", "brown", "deep"
    ] = "medium"

    expression: Literal[
        "happy", "calm", "playful", "thoughtful"
    ] = "happy"

    accessory: Literal[
        "none", "glasses", "sunglasses"
    ] = "none"

    outfit: Literal[
        "casual", "hoodie", "sweater", "formal"
    ] = "casual"

    outfit_color: Literal[
        "purple", "blue", "green",
        "black", "white", "pink", "brown"
    ] = "purple"

    hobby: Literal[
        "none", "reading", "writing",
        "music", "movies", "art",
        "coding", "fitness", "sports",
        "travel", "photography", "gaming",
        "nature", "dance", "cooking"
    ] = "none"

    background: Literal[
        "lavender", "rose", "mint", "sky",
        "peach", "blue", "charcoal", "cream"
    ] = "lavender"


class AvatarResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: UUID

    user_id: UUID

    configuration: AvatarConfiguration

    created_at: datetime

    updated_at: datetime