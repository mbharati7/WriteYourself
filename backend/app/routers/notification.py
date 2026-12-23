from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    Query,
    Response
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.notification import (
    NotificationListResponse
)

from app.services.notification_service import (
    get_notifications,
    mark_notification_read,
    mark_all_notifications_read
)


router = APIRouter(
    prefix="/api/notifications",
    tags=["Notifications"]
)


@router.get(
    "",
    response_model=NotificationListResponse
)
def read_notifications(

    limit: int = Query(
        default=20,
        ge=1,
        le=50
    ),

    offset: int = Query(
        default=0,
        ge=0
    ),

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    return get_notifications(
        db,
        current_user.id,
        limit,
        offset
    )


@router.put(
    "/read-all",
    status_code=204
)
def read_all(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    mark_all_notifications_read(
        db,
        current_user.id
    )

    return Response(status_code=204)


@router.put(
    "/{notification_id}/read",
    status_code=204
)
def mark_read(

    notification_id: UUID,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    mark_notification_read(
        db,
        current_user.id,
        notification_id
    )

    return Response(status_code=204)