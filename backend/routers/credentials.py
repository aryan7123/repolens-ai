import os
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from dotenv import load_dotenv
from database.conn import get_db
from auth.auth import create_access_token, hash_password, verify_password
from models import User
from schemas.user import SignupCredentials, LoginCredentials
from services.email_verification import send_email_verification
from services.generate_code import set_verification_code
from services.rate_limit import rate_limit

load_dotenv()

router = APIRouter(prefix="/auth", tags=["Auth"])

FRONTEND_URL = os.getenv("FRONTEND_URL")

@router.post("/register", status_code=status.HTTP_201_CREATED, dependencies=[Depends(rate_limit("register", 5, 60))])
async def register(data: SignupCredentials, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    name = data.name.strip()
    password = data.password.strip()
    
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is required"
        )
    if not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name is required"
        )
    if not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password is required"
        )
    if len(password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long"
        )
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists"
        )
    
    user = User(name=name, email=email, password=hash_password(password))
    
    db.add(user)
    db.flush()

    code = set_verification_code(user)

    await send_email_verification(user.email, code)

    db.commit()
    db.refresh(user)
    
    return { "message": "User registered successfully" }


@router.post("/login", status_code=status.HTTP_200_OK, dependencies=[Depends(rate_limit("login", 5, 60))])
def login(data: LoginCredentials, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    password = data.password.strip()
    
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is required"
        )
    if not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password is required"
        )
    
    user = db.scalar(select(User).where(User.email == email))
    
    if not user or not verify_password(password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please verify your email address"
        )
    
    return { "message": "Login successful", "access_token": create_access_token(user.id) }
