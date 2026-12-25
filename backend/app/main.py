from fastapi import FastAPI, HTTPException, Request

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.database import engine

from app.routers import (
    auth,
    journal,
    social,
    discovery,
    close_friend,
    profile,
    notification,
    avatar
)


app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for WriteYourself",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.middleware("http")
async def prevent_private_api_caching(
    request: Request,
    call_next
):

    response = await call_next(request)

    if request.url.path.startswith("/api/"):

        response.headers["Cache-Control"] = "no-store"

    return response


app.include_router(auth.router)
app.include_router(journal.router)
app.include_router(social.router)
app.include_router(discovery.router)
app.include_router(close_friend.router)
app.include_router(profile.router)
app.include_router(notification.router)
app.include_router(avatar.router)


@app.get("/")
def root():

    return {
        "message": "Welcome to WriteYourself API"
    }


@app.get("/health")
def health_check():

    try:

        with engine.connect() as connection:

            connection.execute(text("SELECT 1"))

    except SQLAlchemyError:

        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )

    return {
        "status": "healthy",
        "database": "connected"
    }