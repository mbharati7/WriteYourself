from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):

    APP_NAME: str = "WriteYourself API"

    # Application environment

    WRITEYOURSELF_LOCAL_DEVELOPMENT: bool = False

    TRUSTED_ORIGINS: list[str] = Field(
        default_factory=list
    )

    # Local database configuration

    DB_HOST: str = "localhost"
    DB_PORT: int = 5432

    DB_NAME: str | None = None
    DB_USER: str | None = None

    DB_PASSWORD: str | None = Field(
        default=None,
        repr=False
    )

    # Cloud database configuration

    DATABASE_URL: str | None = Field(
        default=None,
        repr=False
    )

    # Authentication

    SECRET_KEY: str = Field(repr=False)

    ALGORITHM: Literal["HS256"] = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=30,
        gt=0
    )

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True
    )

    @property
    def local_development(self) -> bool:

        return self.WRITEYOURSELF_LOCAL_DEVELOPMENT

    @property
    def cookie_secure(self) -> bool:

        return not self.local_development

    @property
    def allowed_origins(self) -> list[str]:

        origins = list(self.TRUSTED_ORIGINS)

        if self.local_development:

            origins.extend([
                "http://localhost:5173",
                "http://localhost:8000",
                "http://127.0.0.1:8000"
            ])

        return list(dict.fromkeys(origins))

    @model_validator(mode="after")
    def validate_configuration(self):

        for origin in self.TRUSTED_ORIGINS:

            parsed = urlsplit(origin)

            if (
                parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.path
                or parsed.query
                or parsed.fragment
                or "*" in origin
            ):
                raise ValueError(
                    "Invalid trusted origin."
                )

            if (
                not self.local_development
                and parsed.scheme != "https"
            ):
                raise ValueError(
                    "Production origins must use HTTPS."
                )

        if not self.DATABASE_URL:

            if not all([
                self.DB_NAME,
                self.DB_USER,
                self.DB_PASSWORD
            ]):
                raise ValueError(
                    "Database configuration is incomplete."
                )

        if not self.local_development:

            if not self.DATABASE_URL:
                raise ValueError(
                    "DATABASE_URL is required in production."
                )

            if not self.TRUSTED_ORIGINS:
                raise ValueError(
                    "TRUSTED_ORIGINS is required in production."
                )

            if len(self.SECRET_KEY) < 32:
                raise ValueError(
                    "Production SECRET_KEY is too short."
                )

        return self


settings = Settings()