import certifi

from sqlalchemy import create_engine, URL
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


def build_database_url():

    # Managed cloud PostgreSQL

    if settings.DATABASE_URL:

        url = make_url(settings.DATABASE_URL)

        if url.drivername not in {
            "postgres",
            "postgresql",
            "postgresql+psycopg"
        }:

            raise ValueError(
                "A PostgreSQL database URL is required."
            )

        url = url.set(
            drivername="postgresql+psycopg"
        )

        if not settings.local_development:

            root_certificate = url.query.get(
                "sslrootcert"
            )

            if not root_certificate or root_certificate == "system":

                root_certificate = certifi.where()

            url = url.update_query_dict({
                "sslmode": "verify-full",
                "sslrootcert": root_certificate
            })

        return url

    # Existing local PostgreSQL database

    return URL.create(
        drivername="postgresql+psycopg",
        username=settings.DB_USER,
        password=settings.DB_PASSWORD,
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        database=settings.DB_NAME
    )


DATABASE_URL = build_database_url()


engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=5,
    pool_recycle=300,
    connect_args={
        "connect_timeout": 10
    }
)


SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False
)


class Base(DeclarativeBase):
    pass


def get_db():

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()