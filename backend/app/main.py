from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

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
    title="WriteYourself API",
    description="Backend API for WriteYourself",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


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

    return {
        "status": "healthy"
    }