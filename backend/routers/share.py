import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import Report, Repository, User
from schemas.repositories import RepositoriesResponse
from schemas.reports import ReportPageResponse
from services.repos import get_user_repo
from services.rate_limit import rate_limit

router = APIRouter(prefix="/share", tags=["Share"])

@router.post("/repos/${repo_id}/share", response_model=RepositoriesResponse)
def share_repo(repo_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    if not repo.share_token:
        repo.share_token = secrets.token_urlsafe(16)

        db.commit()
        db.refresh(repo)

    return repo

@router.post("/repos/${repo_id}/unshare", response_model=RepositoriesResponse)
def unshare_repo(repo_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    repo.share_token = None

    db.commit()
    db.refresh(repo)

    return repo

@router.post("/share/{token}", response_model=ReportPageResponse, dependencies=[Depends(rate_limit("share", 30, 60))])
def get_shared_report(token: str, db: Session = Depends(get_db)):
    repo = db.scalar(select(Repository).where(Repository.share_token == token))

    if not repo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Shared report not found")

    latest = db.scalar(select(Report).where(Report.repository_id == repo.id).order_by(Report.analyzed_at.desc()))

    return { "repo": repo, "report": latest }

