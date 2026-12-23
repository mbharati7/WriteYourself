from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select, delete, func
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from app.models.user import User
from app.models.close_friend import CloseFriend

from app.schemas.close_friend import CloseFriendResponse


def get_close_friends(
    db: Session,
    owner_id: UUID
):

    statement = (
        select(
            User.id,
            User.name,
            User.bio
        )
        .join(
            CloseFriend,
            CloseFriend.friend_id == User.id
        )
        .where(
            CloseFriend.owner_id == owner_id,
            User.is_active.is_(True)
        )
        .order_by(
            func.lower(User.name),
            User.id
        )
    )

    rows = db.execute(
        statement
    ).mappings().all()

    return [
        CloseFriendResponse(**row)
        for row in rows
    ]


def add_close_friend(
    db: Session,
    owner_id: UUID,
    friend_id: UUID
):

    if owner_id == friend_id:

        raise HTTPException(
            status_code=400,
            detail="You cannot add yourself as a close friend"
        )

    friend = db.execute(
        select(
            User.id,
            User.name,
            User.bio
        ).where(
            User.id == friend_id,
            User.is_active.is_(True)
        )
    ).mappings().one_or_none()

    if friend is None:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    statement = (
        insert(CloseFriend)
        .values(
            owner_id=owner_id,
            friend_id=friend_id
        )
        .on_conflict_do_nothing(
            index_elements=[
                "owner_id",
                "friend_id"
            ]
        )
    )

    db.execute(statement)

    response = CloseFriendResponse(**friend)

    db.commit()

    return response


def remove_close_friend(
    db: Session,
    owner_id: UUID,
    friend_id: UUID
):

    statement = delete(CloseFriend).where(
        CloseFriend.owner_id == owner_id,
        CloseFriend.friend_id == friend_id
    )

    db.execute(statement)

    db.commit()