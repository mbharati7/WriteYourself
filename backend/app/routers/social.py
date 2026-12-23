from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.social import JournalLike, JournalBookmark

from app.schemas.social import EngagementResponse

from app.services.social_service import (
    get_engagement,
    set_reaction
)


router = APIRouter(
    prefix="/api/social",
    tags=["Social"]
)


@router.get(
    "/engagement",
    response_model=list[EngagementResponse]
)
def read_engagement(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_engagement(
        db,
        current_user.id
    )


@router.put(
    "/{journal_id}/like",
    response_model=EngagementResponse
)
def like_journal(
    journal_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return set_reaction(
        db,
        current_user.id,
        journal_id,
        JournalLike,
        True
    )


@router.delete(
    "/{journal_id}/like",
    response_model=EngagementResponse
)
def unlike_journal(
    journal_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return set_reaction(
        db,
        current_user.id,
        journal_id,
        JournalLike,
        False
    )


@router.put(
    "/{journal_id}/bookmark",
    response_model=EngagementResponse
)
def bookmark_journal(
    journal_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return set_reaction(
        db,
        current_user.id,
        journal_id,
        JournalBookmark,
        True
    )


@router.delete(
    "/{journal_id}/bookmark",
    response_model=EngagementResponse
)
def remove_bookmark(
    journal_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return set_reaction(
        db,
        current_user.id,
        journal_id,
        JournalBookmark,
        False
    )