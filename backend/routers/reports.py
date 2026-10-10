from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import Repository, User, Report
from schemas.reports import ReportPageResponse

router = APIRouter(prefix="/repos", tags=["Repos"])

def get_user_repo(db: Session, repo_id: int, user: User) -> Repository:
    repo = db.scalar(
        select(Repository).where(Repository.id == repo_id, Repository.user_id == user.id)
    )
    if not repo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found")
    
    return repo


@router.get("/{repo_id}/report", response_model=ReportPageResponse)
def get_report(
    repo_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repo = get_user_repo(db, repo_id, user)
    latest = db.scalar(
        select(Report)
        .where(Report.repository_id == repo.id)
        .order_by(Report.analyzed_at.desc())
    )
    return {"repo": repo, "report": latest}
