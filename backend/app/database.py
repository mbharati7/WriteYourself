
from sqlalchemy import create_engine, URL
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


# Construct database connection URL

DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=settings.DB_USER,
    password=settings.DB_PASSWORD,
    host=settings.DB_HOST,
    port=settings.DB_PORT,
    database=settings.DB_NAME
)


# Create database engine

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# Create database session factory

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False
)


# Base class for database models

class Base(DeclarativeBase):
    pass


# Database session dependency

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
