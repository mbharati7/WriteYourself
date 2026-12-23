from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.schemas.close_friend import CloseFriendResponse

from app.services.close_friend_service import (
    get_close_friends,
    add_close_friend,
    remove_close_friend
)


router = APIRouter(
    prefix="/api/close-friends",
    tags=["Close Friends"]
)


@router.get(
    "",
    response_model=list[CloseFriendResponse]
)
def read_close_friends(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_close_friends(
        db,
        current_user.id
    )


@router.put(
    "/{friend_id}",
    response_model=CloseFriendResponse
)
def create_close_friend(

    friend_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return add_close_friend(
        db,
        current_user.id,
        friend_id
    )


@router.delete(
    "/{friend_id}",
    status_code=204
)
def delete_close_friend(

    friend_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    remove_close_friend(
        db,
        current_user.id,
        friend_id
    )

    return Response(status_code=204)