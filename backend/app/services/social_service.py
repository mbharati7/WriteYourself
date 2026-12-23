from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select, func, delete
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from app.models.journal import Journal
from app.models.social import JournalLike, JournalBookmark

from app.schemas.social import EngagementResponse

from app.services.notification_service import (
    create_notification,
    remove_notification
)


def engagement_query(user_id: UUID):

    like_counts = (
        select(
            JournalLike.journal_id,
            func.count().label("total_likes")
        )
        .group_by(JournalLike.journal_id)
        .subquery()
    )

    is_liked = (
        select(JournalLike.journal_id)
        .where(
            JournalLike.user_id == user_id,
            JournalLike.journal_id == Journal.id
        )
        .correlate(Journal)
        .exists()
    )

    is_bookmarked = (
        select(JournalBookmark.journal_id)
        .where(
            JournalBookmark.user_id == user_id,
            JournalBookmark.journal_id == Journal.id
        )
        .correlate(Journal)
        .exists()
    )

    return (
        select(
            Journal.id.label("journal_id"),

            func.coalesce(
                like_counts.c.total_likes, 0
            ).label("like_count"),

            is_liked.label("is_liked"),

            is_bookmarked.label("is_bookmarked")
        )
        .outerjoin(
            like_counts,
            like_counts.c.journal_id == Journal.id
        )
        .where(
            Journal.visibility == "public",
            Journal.status == "published"
        )
    )


def get_engagement(
    db: Session,
    user_id: UUID
):

    rows = db.execute(
        engagement_query(user_id)
    ).mappings().all()

    return [
        EngagementResponse(**row)
        for row in rows
    ]


def set_reaction(
    db: Session,
    user_id: UUID,
    journal_id: UUID,
    model,
    enabled: bool
):

    available_journal = db.execute(
        select(
            Journal.id,
            Journal.user_id
        )
        .where(
            Journal.id == journal_id,
            Journal.visibility == "public",
            Journal.status == "published"
        )
        .with_for_update()
    ).one_or_none()

    if available_journal is None:

        raise HTTPException(
            status_code=404,
            detail="Journal not found or unavailable"
        )

    author_id = available_journal.user_id

    if enabled:

        statement = (
            insert(model)
            .values(
                user_id=user_id,
                journal_id=journal_id
            )
            .on_conflict_do_nothing(
                index_elements=[
                    "user_id",
                    "journal_id"
                ]
            )
            .returning(model.journal_id)
        )

        inserted_id = db.scalar(statement)

        if (
            inserted_id is not None
            and model is JournalLike
        ):

            create_notification(
                db=db,
                recipient_id=author_id,
                actor_id=user_id,
                kind="like",
                journal_id=journal_id
            )

    else:

        statement = (
            delete(model)
            .where(
                model.user_id == user_id,
                model.journal_id == journal_id
            )
            .returning(model.journal_id)
        )

        deleted_id = db.scalar(statement)

        if (
            deleted_id is not None
            and model is JournalLike
        ):

            remove_notification(
                db=db,
                recipient_id=author_id,
                actor_id=user_id,
                kind="like",
                journal_id=journal_id
            )

    row = db.execute(
        engagement_query(user_id).where(
            Journal.id == journal_id
        )
    ).mappings().one()

    response = EngagementResponse(**row)

    db.commit()

    return response