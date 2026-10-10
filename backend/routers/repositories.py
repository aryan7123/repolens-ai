import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import Repository, User
from schemas.repositories import AddRepositories, RepositoriesResponse

router = APIRouter(prefix="/repos", tags=["Repos"])

GITHUB_URL = re.compile(r"^https://github\.com/([\w.-]+)/([\w.-]+?)(?:\.git)?/?$")

@router.post("", response_model=RepositoriesResponse, status_code=status.HTTP_201_CREATED)
def add_repo(
    data: AddRepositories,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    match = GITHUB_URL.match(data.url.strip())
    if not match:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Enter a valid GitHub repository URL")

    owner, name = match.groups()
    url = f"https://github.com/{owner}/{name}"

    already_added = db.scalar(
        select(Repository).where(Repository.user_id == user.id, Repository.url == url)
    )
    if already_added:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You already added this repository")

    repo = Repository(user_id=user.id, url=url, owner=owner, name=name)
    
    db.add(repo)
    db.commit()
    db.refresh(repo)

    return repo


@router.get("", response_model=list[RepositoriesResponse])
def list_repos(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repos = db.scalars(
        select(Repository)
        .where(Repository.user_id == user.id)
        .order_by(Repository.created_at.desc())
    ).all()
    
    return repos
