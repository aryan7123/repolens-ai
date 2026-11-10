import os
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import create_access_token
from database.conn import get_db
from models.user import User
from services.oauth import get_profile, oauth

router = APIRouter(prefix="/auth", tags=["OAuth"])

FRONTEND_URL=os.getenv("FRONTEND_URL")
BACKEND_URL=os.getenv("BACKEND_URL")

def get_client(provider: str):
    if provider not in ("google", "github"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown Provider"
        )

    client = getattr(oauth, provider, None)

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"{provider} OAuth client is not configured"
        )

    return client

@router.get("/{provider}/login")
async def oauth_login(provider: str, request: Request):
    client = get_client(provider)
    return await client.authorize_redirect(request, f"{BACKEND_URL}/auth/{provider}/callback")

@router.get("/{provider}/callback")
async def oauth_callback(provider: str, request: Request, db: Session = Depends(get_db)):
    client = get_client(provider)
    try:
        token = await client.authorize_access_token(request)
        email, name = await get_profile(provider, client, token)
    except Exception:
        return RedirectResponse(f"{FRONTEND_URL}/login?error=oauth")

    user = db.scalar(select(User).where(User.email == email))
    if not user:
        user = User(name=name, email=email, password=None, is_email_verified=True)
        db.add(user)
    else:
        user.is_email_verified=True

    db.commit()
    db.refresh(user)

    jwt = create_access_token(user.id)
    return RedirectResponse(f"{FRONTEND_URL}/oauth/callback#token={jwt}")

