import uuid

from fastapi import HTTPException, status

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.avatar import UserAvatar

from app.schemas.avatar import AvatarConfiguration


def get_locked_user(
    db: Session,
    user_id: uuid.UUID
):

    statement = (
        select(User)
        .where(
            User.id == user_id,
            User.is_active.is_(True)
        )
        .with_for_update()
    )

    user = db.scalar(statement)

    if not user:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return user


def get_my_avatar(
    db: Session,
    user_id: uuid.UUID
):

    statement = select(UserAvatar).where(
        UserAvatar.user_id == user_id
    )

    return db.scalar(statement)


def save_avatar(
    db: Session,
    user_id: uuid.UUID,
    configuration: AvatarConfiguration
):

    user = get_locked_user(db, user_id)

    avatar = get_my_avatar(db, user_id)

    avatar_data = configuration.model_dump(
        mode="json"
    )

    avatar_id = uuid.uuid4()

    if avatar:

        avatar.id = avatar_id

        avatar.configuration = avatar_data

    else:

        avatar = UserAvatar(
            id=avatar_id,
            user_id=user_id,
            configuration=avatar_data
        )

        db.add(avatar)

    user.avatar_url = f"/api/avatars/{avatar_id}"

    db.commit()

    db.refresh(avatar)

    return avatar


def get_avatar(
    db: Session,
    avatar_id: uuid.UUID
):

    statement = (
        select(UserAvatar)
        .join(
            User,
            User.id == UserAvatar.user_id
        )
        .where(
            UserAvatar.id == avatar_id,
            User.is_active.is_(True)
        )
    )

    avatar = db.scalar(statement)

    if not avatar:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Avatar not found"
        )

    return avatar


def remove_avatar(
    db: Session,
    user_id: uuid.UUID
):

    user = get_locked_user(db, user_id)

    avatar = get_my_avatar(db, user_id)

    if avatar:

        db.delete(avatar)

    user.avatar_url = None

    db.commit()