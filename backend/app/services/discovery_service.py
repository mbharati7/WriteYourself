from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select, func, delete
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from app.models.user import User
from app.models.follow import UserFollow

from app.schemas.discovery import (
    PublicUserResponse,
    UserDiscoveryResponse
)

from app.services.notification_service import (
    create_notification,
    remove_notification
)


def public_user_query(current_user_id: UUID):

    followers_count = (
        select(func.count())
        .select_from(UserFollow)
        .where(
            UserFollow.followed_id == User.id
        )
        .correlate(User)
        .scalar_subquery()
    )

    following_count = (
        select(func.count())
        .select_from(UserFollow)
        .where(
            UserFollow.follower_id == User.id
        )
        .correlate(User)
        .scalar_subquery()
    )

    is_following = (
        select(UserFollow.follower_id)
        .where(
            UserFollow.follower_id == current_user_id,
            UserFollow.followed_id == User.id
        )
        .correlate(User)
        .exists()
    )

    return select(

        User.id,

        User.name,

        User.bio,

        User.avatar_url,

        followers_count.label("followers_count"),

        following_count.label("following_count"),

        is_following.label("is_following")

    ).where(
        User.is_active.is_(True)
    )


def discover_users(
    db: Session,
    current_user_id: UUID,
    search: str,
    limit: int,
    offset: int
):

    statement = public_user_query(
        current_user_id
    ).where(
        User.id != current_user_id
    )

    if search.strip():

        statement = statement.where(
            User.name.icontains(
                search.strip(),
                autoescape=True
            )
        )

    statement = (
        statement
        .order_by(
            func.lower(User.name),
            User.id
        )
        .offset(offset)
        .limit(limit + 1)
    )

    rows = db.execute(
        statement
    ).mappings().all()

    return UserDiscoveryResponse(

        users=[
            PublicUserResponse(**row)
            for row in rows[:limit]
        ],

        has_more=len(rows) > limit
    )


def get_public_profile(
    db: Session,
    current_user_id: UUID,
    user_id: UUID
):

    row = db.execute(
        public_user_query(
            current_user_id
        ).where(
            User.id == user_id
        )
    ).mappings().one_or_none()

    if row is None:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return PublicUserResponse(**row)


def set_follow(
    db: Session,
    current_user_id: UUID,
    target_user_id: UUID,
    enabled: bool
):

    if current_user_id == target_user_id:

        raise HTTPException(
            status_code=400,
            detail="You cannot follow yourself"
        )

    target_user = db.scalar(
        select(User.id).where(
            User.id == target_user_id,
            User.is_active.is_(True)
        )
    )

    if target_user is None:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if enabled:

        statement = (
            insert(UserFollow)
            .values(
                follower_id=current_user_id,
                followed_id=target_user_id
            )
            .on_conflict_do_nothing(
                index_elements=[
                    "follower_id",
                    "followed_id"
                ]
            )
            .returning(UserFollow.followed_id)
        )

        inserted_id = db.scalar(statement)

        if inserted_id is not None:

            create_notification(
                db=db,
                recipient_id=target_user_id,
                actor_id=current_user_id,
                kind="follow"
            )

    else:

        statement = (
            delete(UserFollow)
            .where(
                UserFollow.follower_id == current_user_id,

                UserFollow.followed_id == target_user_id
            )
            .returning(UserFollow.followed_id)
        )

        deleted_id = db.scalar(statement)

        if deleted_id is not None:

            remove_notification(
                db=db,
                recipient_id=target_user_id,
                actor_id=current_user_id,
                kind="follow"
            )

    db.commit()

    return get_public_profile(
        db,
        current_user_id,
        target_user_id
    )