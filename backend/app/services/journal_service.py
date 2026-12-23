from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.journal import Journal

from app.schemas.journal import (
    JournalCreate,
    JournalUpdate
)

from app.core.permissions import (
    close_friend_access,
    journal_read_permission
)


def create_journal(
    db: Session,
    user_id: UUID,
    journal_data: JournalCreate
):

    journal = Journal(
        user_id=user_id,
        **journal_data.model_dump()
    )

    db.add(journal)

    db.commit()

    db.refresh(journal)

    return journal


def get_my_journals(
    db: Session,
    user_id: UUID
):

    statement = (
        select(Journal)
        .where(
            Journal.user_id == user_id
        )
        .order_by(
            Journal.created_at.desc()
        )
    )

    return db.scalars(statement).all()


def get_public_feed(db: Session):

    statement = (
        select(Journal)
        .where(
            Journal.status == "published",
            Journal.visibility == "public"
        )
        .order_by(
            Journal.created_at.desc()
        )
    )

    return db.scalars(statement).all()


def get_close_friends_feed(
    db: Session,
    viewer_id: UUID
):

    statement = (
        select(Journal)
        .where(
            Journal.status == "published",

            Journal.visibility == "close_friends",

            Journal.user_id != viewer_id,

            close_friend_access(viewer_id)
        )
        .order_by(
            Journal.created_at.desc()
        )
    )

    return db.scalars(statement).all()


def get_journal(
    db: Session,
    journal_id: UUID,
    viewer_id: UUID
):

    statement = select(Journal).where(

        Journal.id == journal_id,

        journal_read_permission(viewer_id)

    )

    journal = db.scalar(statement)

    if journal is None:

        raise HTTPException(
            status_code=404,
            detail="Journal not found"
        )

    return journal


def get_owned_journal(
    db: Session,
    journal_id: UUID,
    user_id: UUID
):

    statement = select(Journal).where(

        Journal.id == journal_id,

        Journal.user_id == user_id

    )

    journal = db.scalar(statement)

    if journal is None:

        raise HTTPException(
            status_code=404,
            detail="Journal not found"
        )

    return journal


def update_journal(
    db: Session,
    journal_id: UUID,
    user_id: UUID,
    journal_data: JournalUpdate
):

    journal = get_owned_journal(
        db,
        journal_id,
        user_id
    )

    updated_data = journal_data.model_dump()

    for key, value in updated_data.items():

        setattr(
            journal,
            key,
            value
        )

    db.commit()

    db.refresh(journal)

    return journal


def delete_journal(
    db: Session,
    journal_id: UUID,
    user_id: UUID
):

    journal = get_owned_journal(
        db,
        journal_id,
        user_id
    )

    db.delete(journal)

    db.commit()