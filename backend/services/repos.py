# services/repo.py
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from models import Repository, User

def get_user_repo(db: Session, repo_id: int, user: User) -> Repository:
    repo = db.scalar(
        select(Repository).where(Repository.id == repo_id, Repository.user_id == user.id)
    )
    if not repo:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Repository not found")
    return repo

