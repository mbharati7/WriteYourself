from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.user import User
from app.models.avatar import UserAvatar

from app.core.dependencies import get_current_user

from app.schemas.avatar import (
    AvatarConfiguration,
    AvatarResponse
)

from app.services.avatar_service import (
    get_my_avatar,
    save_avatar,
    get_avatar,
    remove_avatar
)


router = APIRouter(
    prefix="/api/avatars",
    tags=["Avatars"]
)


@router.post(
    "/me",
    response_model=AvatarResponse
)
def create_or_update_my_avatar(
    configuration: AvatarConfiguration,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    response.headers["Cache-Control"] = "private, no-store"

    return save_avatar(
        db,
        current_user.id,
        configuration
    )


@router.get(
    "/me",
    response_model=AvatarResponse | None
)
def retrieve_my_avatar(
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    response.headers["Cache-Control"] = "private, no-store"

    return get_my_avatar(
        db,
        current_user.id
    )


@router.delete(
    "/me",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response
)
def delete_my_avatar(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    remove_avatar(
        db,
        current_user.id
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )


@router.get(
    "/by-user/{user_id}",
    response_model=AvatarResponse | None,
    dependencies=[Depends(get_current_user)]
)
def retrieve_avatar_by_user(
    user_id: UUID,
    response: Response,
    db: Session = Depends(get_db)
):

    response.headers["Cache-Control"] = "private, no-store"

    statement = (
        select(UserAvatar)
        .join(
            User,
            User.id == UserAvatar.user_id
        )
        .where(
            UserAvatar.user_id == user_id,
            User.is_active.is_(True)
        )
    )

    return db.scalar(statement)


@router.get(
    "/{avatar_id}",
    response_model=AvatarResponse,
    dependencies=[Depends(get_current_user)]
)
def retrieve_avatar(
    avatar_id: UUID,
    response: Response,
    db: Session = Depends(get_db)
):

    response.headers["Cache-Control"] = "private, no-store"

    return get_avatar(
        db,
        avatar_id
    )