from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from auth.auth import get_current_user
from database.conn import get_db
from models.user import User
from schemas.settings import getUserSettings, updateUserSettings

router = APIRouter(prefix="/me", tags=["Settings"])

@router.get("", status_code=status.HTTP_200_OK, response_model=getUserSettings)
async def get_user_settings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    settings = db.scalar(select(User).where(User.id == user.id))

    if not settings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if settings.password:
        has_password = True

    return getUserSettings(
        id=settings.id,
        name=settings.name,
        email=settings.email,
        is_email_verified=settings.is_email_verified,
        has_password=has_password if settings.password else False,
    )

@router.patch("", status_code=status.HTTP_200_OK, response_model=getUserSettings)
async def update_user_settings(
    updated_settings: updateUserSettings,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    settings = db.scalar(select(User).where(User.id == user.id))

    if not settings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if updated_settings.name is not None:
        settings.name = updated_settings.name

    if updated_settings.email is not None:
        settings.email = updated_settings.email

    if updated_settings.password is not None:
        settings.password = updated_settings.password

    db.commit()
    db.refresh(settings)

    return getUserSettings(
        id=settings.id,
        name=settings.name,
        email=settings.email,
        is_email_verified=settings.is_email_verified,
        has_password=True if settings.password else False,
    )
