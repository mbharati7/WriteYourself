from datetime import datetime, timezone

from fastapi import HTTPException, status

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.refresh_token import RefreshToken

from app.schemas.password import ChangePasswordRequest

from app.core.security import (
    hash_password,
    verify_password
)

from app.services.refresh_token_service import lock_user


def change_user_password(
    db: Session,
    current_user: User,
    password_data: ChangePasswordRequest
):

    user_id = current_user.id

    expected_version = current_user.token_version

    user = lock_user(db, user_id)


    if (
        user is None
        or not user.is_active
        or user.token_version != expected_version
    ):

        db.rollback()

        raise HTTPException(

            status_code=status.HTTP_401_UNAUTHORIZED,

            detail="Your session is no longer valid"

        )


    current_password = (
        password_data.current_password
        .get_secret_value()
    )

    new_password = (
        password_data.new_password
        .get_secret_value()
    )


    if not verify_password(
        current_password,
        user.password_hash
    ):

        db.rollback()

        raise HTTPException(

            status_code=status.HTTP_400_BAD_REQUEST,

            detail="Current password is incorrect"

        )


    if current_password == new_password:

        db.rollback()

        raise HTTPException(

            status_code=status.HTTP_400_BAD_REQUEST,

            detail="New password must differ from the current password"

        )


    # Store the newly hashed password.
    user.password_hash = hash_password(
        new_password
    )


    # Invalidate previously issued access tokens.
    user.token_version += 1


    # Revoke all existing refresh sessions.
    db.execute(

        update(RefreshToken)
        .where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked_at.is_(None)
        )
        .values(
            revoked_at=datetime.now(timezone.utc)
        )

    )


    db.commit()