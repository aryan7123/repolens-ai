
from datetime import datetime
from database.conn import get_db
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from models.user import User
from schemas.email_verification import EmailVerificationRequest
from services.rate_limit import rate_limit

router = APIRouter(
    prefix="/email-verification",
    tags=["email-verification"],
)

@router.post("", status_code=status.HTTP_200_OK, dependencies=[Depends(rate_limit("verify", 5, 60))])
def verify_email(
    payload: EmailVerificationRequest,
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    
    user = db.scalar(
        select(User).where(User.email == email)
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification request.",
        )

    if user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already verified.",
        )

    if not user.verification_code or not user.verification_expiry:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active verification code. Request a new code.",
        )

    if datetime.utcnow() >= user.verification_expiry:
        user.verification_code = None
        user.verification_expiry = None
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Request a new code.",
        )

    if user.verification_code != payload.code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code.",
        )

    user.is_email_verified = True
    user.verification_code = None
    user.verification_expiry = None

    db.commit()

    return {"message": "Email verified successfully."}
