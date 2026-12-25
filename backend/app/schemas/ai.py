from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StrictBool,
    field_validator,
    model_validator
)


SuggestionMode = Literal[
    "grammar",
    "vocabulary",
    "clarity",
    "all"
]


SuggestionCategory = Literal[
    "grammar",
    "vocabulary",
    "clarity"
]


class WritingSuggestionRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    text: str = Field(
        min_length=1,
        max_length=3000
    )

    mode: SuggestionMode = "all"

    consent: StrictBool


    @field_validator("text")
    @classmethod
    def validate_text(cls, value):

        if not value.strip():

            raise ValueError(
                "Please enter some text."
            )

        return value


    @field_validator("consent")
    @classmethod
    def validate_consent(cls, value):

        if not value:

            raise ValueError(
                "Consent is required before requesting AI suggestions."
            )

        return value


class SuggestionCandidate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    category: SuggestionCategory

    original: str = Field(
        min_length=1,
        max_length=500
    )

    replacement: str = Field(
        min_length=1,
        max_length=500
    )

    reason: str = Field(
        min_length=1,
        max_length=300
    )


    @model_validator(mode="after")
    def validate_suggestion(self):

        if self.original == self.replacement:

            raise ValueError(
                "Suggestion must contain a meaningful change."
            )

        return self


class ModelSuggestionResponse(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    suggestions: list[SuggestionCandidate] = Field(
        max_length=5
    )


class WritingSuggestion(SuggestionCandidate):

    start: int = Field(
        ge=0,
        description="Verified UTF-16 start offset"
    )

    end: int = Field(
        ge=1,
        description="Verified UTF-16 end offset"
    )


    @model_validator(mode="after")
    def validate_positions(self):

        if self.end <= self.start:

            raise ValueError(
                "Invalid suggestion position."
            )

        return self


class WritingSuggestionResponse(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    suggestions: list[WritingSuggestion] = Field(
        max_length=5
    )