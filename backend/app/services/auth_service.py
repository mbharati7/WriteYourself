
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from fastapi import HTTPException, status

from app.models.user import User
from app.schemas.user import UserCreate

from app.core.security import (
    hash_password,
    verify_password
)


# Used to reduce timing differences for unknown emails
DUMMY_PASSWORD_HASH = hash_password(
    "dummy-password-not-used-for-login"
)


def get_user_by_email(
    db: Session,
    email: str
):

    statement = select(User).where(
        User.email == email.strip().lower()
    )

    return db.scalar(statement)


def register_user(
    db: Session,
    user_data: UserCreate
):

    email = user_data.email.strip().lower()

    existing_user = get_user_by_email(
        db,
        email
    )

    if existing_user:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    new_user = User(
        name=user_data.name,
        email=email,
        password_hash=hash_password(
            user_data.password
        )
    )

    db.add(new_user)

    try:

        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Account could not be created due to a data conflict"
        )

    db.refresh(new_user)

    return new_user


def authenticate_user(
    db: Session,
    email: str,
    password: str
):

    user = get_user_by_email(db, email)

    stored_hash = (
        user.password_hash
        if user
        else DUMMY_PASSWORD_HASH
    )

    valid_password = verify_password(
        password,
        stored_hash
    )

    if not user or not valid_password:

        return None

    if not user.is_active:

        return None

    return user
