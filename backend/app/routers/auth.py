import os
from datetime import datetime, timezone
from urllib.parse import urlsplit

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
    status
)

from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User

from app.schemas.user import (
    UserCreate,
    UserResponse
)

from app.schemas.auth import (
    LoginRequest,
    TokenResponse
)

from app.services.auth_service import (
    register_user,
    authenticate_user
)

from app.services.refresh_token_service import (
    RefreshGrant,
    create_refresh_token,
    rotate_refresh_token,
    revoke_refresh_token
)

from app.core.security import create_access_token
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


REFRESH_COOKIE_NAME = "writeyourself_refresh"

REFRESH_COOKIE_PATH = "/api/auth"

# Secure cookies are enabled by default.
# Disable only for local HTTP development.
COOKIE_SECURE = (
    os.getenv("WRITEYOURSELF_LOCAL_DEVELOPMENT") != "1"
)


TRUSTED_ORIGINS = {
    "http://localhost:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000"
}


def verify_request_origin(request: Request):

    origin = request.headers.get("origin")

    if origin is None:

        referer = request.headers.get("referer")

        if referer:

            parsed = urlsplit(referer)

            origin = (
                f"{parsed.scheme}://{parsed.netloc}"
            )

    if origin not in TRUSTED_ORIGINS:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Untrusted request origin"
        )


def set_refresh_cookie(
    response: Response,
    grant: RefreshGrant
):

    expires_at_utc = grant.expires_at.astimezone(
        timezone.utc
    )

    remaining_seconds = max(
        0,
        int(
            (
                expires_at_utc -
                datetime.now(timezone.utc)
            ).total_seconds()
        )
    )

    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=grant.raw_token,
        max_age=remaining_seconds,
        expires=expires_at_utc,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path=REFRESH_COOKIE_PATH
    )

    response.headers["Cache-Control"] = "no-store"


def clear_refresh_cookie(response: Response):

    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=REFRESH_COOKIE_PATH,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax"
    )

    response.headers["Cache-Control"] = "no-store"


def expired_session_response():

    response = JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "detail": "Invalid or expired session"
        }
    )

    clear_refresh_cookie(response)

    return response


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    return register_user(db, user_data)


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    credentials: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    verify_request_origin(request)

    user = authenticate_user(
        db,
        credentials.email,
        credentials.password
    )

    if not user:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    user_id = user.id

    # Revoke the previous browser session
    existing_token = request.cookies.get(
        REFRESH_COOKIE_NAME
    )

    if existing_token:

        revoke_refresh_token(
            db,
            existing_token
        )

    # Generate JWT access token
    access_token = create_access_token(
        str(user_id)
    )

    # Create refresh session
    grant = create_refresh_token(
        db,
        user_id
    )

    # Send refresh token through HttpOnly cookie
    set_refresh_cookie(
        response,
        grant
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.post(
    "/refresh",
    response_model=TokenResponse
)
def refresh_session(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    verify_request_origin(request)

    raw_token = request.cookies.get(
        REFRESH_COOKIE_NAME
    )

    if not raw_token:

        return expired_session_response()

    try:

        grant = rotate_refresh_token(
            db,
            raw_token
        )

    except HTTPException as error:

        if error.status_code == 401:

            return expired_session_response()

        raise

    user = db.get(
        User,
        grant.user_id
    )

    if not user or not user.is_active:

        revoke_refresh_token(
            db,
            grant.raw_token
        )

        return expired_session_response()

    access_token = create_access_token(
        str(user.id)
    )

    set_refresh_cookie(
        response,
        grant
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT
)
def logout(
    request: Request,
    db: Session = Depends(get_db)
):

    verify_request_origin(request)

    raw_token = request.cookies.get(
        REFRESH_COOKIE_NAME
    )

    if raw_token:

        revoke_refresh_token(
            db,
            raw_token
        )

    response = Response(
        status_code=status.HTTP_204_NO_CONTENT
    )

    clear_refresh_cookie(response)

    return response


@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):

    return current_user