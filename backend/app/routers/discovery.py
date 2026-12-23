from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.discovery import (
    PublicUserResponse,
    UserDiscoveryResponse
)

from app.services.discovery_service import (
    discover_users,
    get_public_profile,
    set_follow
)


router = APIRouter(
    prefix="/api/users",
    tags=["Users and Discovery"]
)


@router.get(
    "",
    response_model=UserDiscoveryResponse
)
def search_users(

    q: str = Query(
        default="",
        max_length=100
    ),

    limit: int = Query(
        default=20,
        ge=1,
        le=50
    ),

    offset: int = Query(
        default=0,
        ge=0
    ),

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return discover_users(
        db,
        current_user.id,
        q,
        limit,
        offset
    )


@router.get(
    "/{user_id}",
    response_model=PublicUserResponse
)
def read_public_profile(

    user_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_public_profile(
        db,
        current_user.id,
        user_id
    )


@router.put(
    "/{user_id}/follow",
    response_model=PublicUserResponse
)
def follow_user(

    user_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return set_follow(
        db,
        current_user.id,
        user_id,
        True
    )


@router.delete(
    "/{user_id}/follow",
    response_model=PublicUserResponse
)
def unfollow_user(

    user_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return set_follow(
        db,
        current_user.id,
        user_id,
        False
    )