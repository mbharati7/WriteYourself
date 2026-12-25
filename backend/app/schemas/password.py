from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SecretStr
)


class ChangePasswordRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    current_password: SecretStr = Field(
        min_length=1,
        max_length=128
    )

    new_password: SecretStr = Field(
        min_length=8,
        max_length=128
    )