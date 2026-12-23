from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.follow import UserFollow
from app.models.close_friend import CloseFriend

from app.schemas.profile import (
    ProfileUpdate,
    ProfileResponse
)


def get_profile(
    db: Session,
    user: User
):

    followers_count = db.scalar(
        select(func.count())
        .select_from(UserFollow)
        .where(
            UserFollow.followed_id == user.id
        )
    )

    following_count = db.scalar(
        select(func.count())
        .select_from(UserFollow)
        .where(
            UserFollow.follower_id == user.id
        )
    )

    close_friends_count = db.scalar(
        select(func.count())
        .select_from(CloseFriend)
        .join(
            User,
            CloseFriend.friend_id == User.id
        )
        .where(
            CloseFriend.owner_id == user.id,
            User.is_active.is_(True)
        )
    )

    return ProfileResponse(

        id=user.id,

        name=user.name,

        email=user.email,

        bio=user.bio,

        avatar_url=user.avatar_url,

        created_at=user.created_at,

        updated_at=user.updated_at,

        followers_count=followers_count or 0,

        following_count=following_count or 0,

        close_friends_count=close_friends_count or 0
    )


def update_profile(
    db: Session,
    user: User,
    profile_data: ProfileUpdate
):

    user.name = profile_data.name

    user.bio = profile_data.bio

    db.commit()

    db.refresh(user)

    return get_profile(
        db,
        user
    )