import hashlib
import secrets
import uuid

from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.refresh_token import RefreshToken
from app.models.user import User


REFRESH_TOKEN_EXPIRE_DAYS = 7


@dataclass
class RefreshGrant:

    user_id: uuid.UUID

    raw_token: str = field(repr=False)

    expires_at: datetime

    token_version: int


def utc_now():

    return datetime.now(timezone.utc)


def generate_refresh_token():

    return secrets.token_urlsafe(32)


def hash_refresh_token(raw_token: str):

    return hashlib.sha256(
        raw_token.encode("utf-8")
    ).hexdigest()


def authentication_error():

    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired session"
    )


def lock_user(
    db: Session,
    user_id: uuid.UUID
):

    return db.scalar(

        select(User)
        .where(User.id == user_id)
        .with_for_update()
        .execution_options(populate_existing=True)

    )


def lock_token_family(
    db: Session,
    family_id: uuid.UUID
):

    return db.scalar(

        select(RefreshToken.id)
        .where(RefreshToken.id == family_id)
        .with_for_update()

    )


def revoke_family(
    db: Session,
    family_id: uuid.UUID
):

    db.execute(

        update(RefreshToken)
        .where(
            RefreshToken.family_id == family_id,
            RefreshToken.revoked_at.is_(None)
        )
        .values(revoked_at=utc_now())

    )


def create_refresh_token(
    db: Session,
    user_id: uuid.UUID,
    token_version: int
):

    user = lock_user(db, user_id)

    if (
        user is None
        or not user.is_active
        or user.token_version != token_version
    ):

        db.rollback()

        raise authentication_error()


    raw_token = generate_refresh_token()

    family_id = uuid.uuid4()

    expires_at = utc_now() + timedelta(
        days=REFRESH_TOKEN_EXPIRE_DAYS
    )

    token = RefreshToken(

        id=family_id,

        user_id=user_id,

        family_id=family_id,

        token_hash=hash_refresh_token(raw_token),

        token_version=token_version,

        expires_at=expires_at

    )

    db.add(token)

    db.commit()

    return RefreshGrant(

        user_id=user_id,

        raw_token=raw_token,

        expires_at=expires_at,

        token_version=token_version

    )


def rotate_refresh_token(
    db: Session,
    raw_token: str
):

    if not raw_token or len(raw_token) > 128:

        raise authentication_error()


    token_hash = hash_refresh_token(raw_token)

    token_identity = db.execute(

        select(
            RefreshToken.user_id,
            RefreshToken.family_id
        )
        .where(
            RefreshToken.token_hash == token_hash
        )

    ).one_or_none()


    if token_identity is None:

        raise authentication_error()


    user_id, family_id = token_identity

    # Lock the user before locking the token family.
    user = lock_user(db, user_id)

    if user is None:

        db.rollback()

        raise authentication_error()


    if lock_token_family(db, family_id) is None:

        db.rollback()

        raise authentication_error()


    token = db.scalar(

        select(RefreshToken)
        .where(
            RefreshToken.token_hash == token_hash
        )
        .execution_options(populate_existing=True)

    )


    if token is None:

        db.rollback()

        raise authentication_error()


    now = utc_now()

    if (

        token.revoked_at is not None

        or token.expires_at <= now

        or not user.is_active

        or token.token_version != user.token_version

    ):

        revoke_family(db, family_id)

        db.commit()

        raise authentication_error()


    expires_at = token.expires_at

    token_version = token.token_version

    token.revoked_at = now

    new_raw_token = generate_refresh_token()

    new_token = RefreshToken(

        user_id=user_id,

        family_id=family_id,

        token_hash=hash_refresh_token(
            new_raw_token
        ),

        token_version=token_version,

        expires_at=expires_at

    )

    db.add(new_token)

    db.commit()

    return RefreshGrant(

        user_id=user_id,

        raw_token=new_raw_token,

        expires_at=expires_at,

        token_version=token_version

    )


def revoke_refresh_token(
    db: Session,
    raw_token: str
):

    if not raw_token or len(raw_token) > 128:

        return


    token_hash = hash_refresh_token(raw_token)

    token_identity = db.execute(

        select(
            RefreshToken.user_id,
            RefreshToken.family_id
        )
        .where(
            RefreshToken.token_hash == token_hash
        )

    ).one_or_none()


    if token_identity is None:

        return


    user_id, family_id = token_identity

    if lock_user(db, user_id) is None:

        db.rollback()

        return


    if lock_token_family(db, family_id) is None:

        db.rollback()

        return


    revoke_family(db, family_id)

    db.commit()