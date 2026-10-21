import os
import bcrypt
import jwt
import hashlib
import hmac

from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, status, Depends
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database.conn import get_db
from models import User

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
TOKEN_HOURS = int(os.getenv("TOKEN_HOURS"))
CODE_HASH_SECRET = os.getenv("CODE_HASH_SECRET")

bearer = HTTPBearer()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_access_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS)
    return jwt.encode({"sub": str(user_id), "exp": expires}, SECRET_KEY, algorithm=ALGORITHM)

def hash_code(code: str, purpose: str) -> str:
    message = f"{purpose}:{code}".encode("utf-8")

    return hmac.new(
        CODE_HASH_SECRET.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()

def verify_code(code: str, hashed: str, purpose: str) -> bool:
    expected_hash = hash_code(code, purpose)

    return hmac.compare_digest(expected_hash, hashed)

def hash_verification_code(code: str) -> str:
    return hash_code(code, "email-verification")

def verify_verification_code(code: str, hashed: str) -> bool:
    return verify_code(code, hashed, "email-verification")

def hash_reset_pass_code(code: str) -> str:
    return hash_code(code, "password-reset")

def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db)
) -> User:
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user = db.get(User, int(payload.get("sub")))
    except(jwt.PyJWTError, KeyError, ValueError):
        user = None
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    return user
