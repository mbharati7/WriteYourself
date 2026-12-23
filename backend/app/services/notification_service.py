from uuid import UUID

from fastapi import HTTPException

from sqlalchemy import (
    select,
    update,
    delete,
    func,
    and_
)

from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.user import User
from app.models.journal import Journal

from app.schemas.notification import (
    NotificationResponse,
    NotificationListResponse
)


def create_notification(
    db: Session,
    recipient_id: UUID,
    actor_id: UUID,
    kind: str,
    journal_id: UUID | None = None
):

    if recipient_id == actor_id:
        return

    notification = Notification(
        recipient_id=recipient_id,
        actor_id=actor_id,
        kind=kind,
        journal_id=journal_id
    )

    db.add(notification)


def remove_notification(
    db: Session,
    recipient_id: UUID,
    actor_id: UUID,
    kind: str,
    journal_id: UUID | None = None
):

    statement = delete(Notification).where(

        Notification.recipient_id == recipient_id,

        Notification.actor_id == actor_id,

        Notification.kind == kind,

        Notification.journal_id == journal_id

    )

    db.execute(statement)


def get_notifications(
    db: Session,
    recipient_id: UUID,
    limit: int,
    offset: int
):

    statement = (
        select(

            Notification.id,

            Notification.kind,

            Notification.actor_id,

            User.name.label("actor_name"),

            Notification.journal_id,

            Journal.title.label("journal_title"),

            Notification.is_read,

            Notification.created_at

        )
        .select_from(Notification)
        .join(
            User,
            User.id == Notification.actor_id
        )
        .outerjoin(
            Journal,
            and_(
                Journal.id == Notification.journal_id,
                Journal.user_id == recipient_id
            )
        )
        .where(
            Notification.recipient_id == recipient_id
        )
        .order_by(
            Notification.created_at.desc(),
            Notification.id.desc()
        )
        .offset(offset)
        .limit(limit + 1)
    )

    rows = db.execute(
        statement
    ).mappings().all()

    unread_count = db.scalar(

        select(func.count())
        .select_from(Notification)
        .where(
            Notification.recipient_id == recipient_id,

            Notification.is_read.is_(False)
        )
    )

    return NotificationListResponse(

        notifications=[
            NotificationResponse(**row)
            for row in rows[:limit]
        ],

        unread_count=unread_count or 0,

        has_more=len(rows) > limit
    )


def mark_notification_read(
    db: Session,
    recipient_id: UUID,
    notification_id: UUID
):

    statement = (
        update(Notification)
        .where(
            Notification.id == notification_id,

            Notification.recipient_id == recipient_id
        )
        .values(is_read=True)
        .returning(Notification.id)
    )

    updated_id = db.scalar(statement)

    if updated_id is None:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    db.commit()


def mark_all_notifications_read(
    db: Session,
    recipient_id: UUID
):

    statement = update(Notification).where(

        Notification.recipient_id == recipient_id,

        Notification.is_read.is_(False)

    ).values(
        is_read=True
    )

    db.execute(statement)

    db.commit()