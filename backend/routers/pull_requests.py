import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from auth.auth import get_current_user
from database.conn import get_db
from services.repos import get_user_repo
from services import github
from services.rate_limit import rate_limit
from services import ai
from services import review
from schemas.pull_requests import PullRequestItem, PullRequestReview
from models.user import User

router = APIRouter(prefix="/repos", tags=["Pull Requests"])

@router.get("/{repo_id}/pulls", response_model=list[PullRequestItem])
def list_pulls(repo_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    try:
        return github.list_pull_requests(repo.owner, repo.name)
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not reach GitHub")


@router.post(
    "/{repo_id}/pulls/{number}/review",
    response_model=PullRequestReview,
    dependencies=[Depends(rate_limit("review", 5, 60))],
)
def review_pull(number: int, repo_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    try:
        title, files = github.get_pull_request(repo.owner, repo.name, number)
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not reach GitHub")

    chosen, note = review.pick_files(files)
    if not chosen:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This pull request has no reviewable code changes")

    result = ai.review_pull_request(title, chosen)
    return {"number": number, "title": title, "findings": review.verified(result.findings, chosen), "note": note}

