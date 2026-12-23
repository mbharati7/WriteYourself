from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db

from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.journal import (
    JournalCreate,
    JournalUpdate,
    JournalResponse
)

from app.services.journal_service import (
    create_journal,
    get_my_journals,
    get_public_feed,
    get_close_friends_feed,
    get_journal,
    update_journal,
    delete_journal
)


router = APIRouter(
    prefix="/api/journals",
    tags=["Journals"]
)


@router.post(
    "",
    response_model=JournalResponse,
    status_code=201
)
def create_new_journal(

    journal_data: JournalCreate,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return create_journal(
        db=db,
        user_id=current_user.id,
        journal_data=journal_data
    )


@router.get(
    "/mine",
    response_model=list[JournalResponse]
)
def read_my_journals(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_my_journals(
        db,
        current_user.id
    )


@router.get(
    "/feed",
    response_model=list[JournalResponse]
)
def read_public_feed(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_public_feed(db)


@router.get(
    "/close-friends-feed",
    response_model=list[JournalResponse]
)
def read_close_friends_feed(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_close_friends_feed(
        db,
        current_user.id
    )


@router.get(
    "/{journal_id}",
    response_model=JournalResponse
)
def read_journal(

    journal_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_journal(
        db,
        journal_id,
        current_user.id
    )


@router.put(
    "/{journal_id}",
    response_model=JournalResponse
)
def edit_journal(

    journal_id: UUID,

    journal_data: JournalUpdate,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return update_journal(
        db=db,
        journal_id=journal_id,
        user_id=current_user.id,
        journal_data=journal_data
    )


@router.delete(
    "/{journal_id}",
    status_code=204
)
def remove_journal(

    journal_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    delete_journal(
        db,
        journal_id,
        current_user.id
    )

    return Response(status_code=204)