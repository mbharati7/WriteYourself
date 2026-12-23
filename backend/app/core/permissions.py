from uuid import UUID

from sqlalchemy import select, and_, or_

from app.models.journal import Journal
from app.models.close_friend import CloseFriend


def close_friend_access(viewer_id: UUID):

    return (
        select(CloseFriend.friend_id)
        .where(
            CloseFriend.owner_id == Journal.user_id,
            CloseFriend.friend_id == viewer_id
        )
        .correlate(Journal)
        .exists()
    )


def journal_read_permission(viewer_id: UUID):

    return or_(

        # Authors can access their own journals.

        Journal.user_id == viewer_id,

        # Other users can access eligible published journals.

        and_(
            Journal.status == "published",

            or_(
                Journal.visibility == "public",

                and_(
                    Journal.visibility == "close_friends",

                    close_friend_access(viewer_id)
                )
            )
        )
    )