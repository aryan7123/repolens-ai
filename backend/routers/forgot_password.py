import secrets
from sqlalchemy import select
from sqlalchemy.orm import Session
from fastapi import APIRouter, HTTPException, status, Depends
from database.conn import get_db
from models.user import User
from schemas.forgot_password import SendEmailRequest
from services.send_reset_code import send_password_reset_email
from services.rate_limit import rate_limit

router = APIRouter(prefix="/forgot-password", tags=["forgot-password"])

@router.post("", status_code=status.HTTP_200_OK, dependencies=[Depends(rate_limit("forgot_password", 5, 60))])
async def forgot_password(data: SendEmailRequest, db: Session = Depends(get_db)):
    email = data.email.strip().lower()

    existing_email = db.scalar(select(User).where(User.email == email))

    if not email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email address is required")

    if not existing_email:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Email address not found")

    reset_code = f"{secrets.randbelow(1_000_000):06d}"

    await send_password_reset_email(
        recipient_email=email,
        code=reset_code
    )

    return {
        "message": "An email for password reset instructions has been sent to you."
    }
