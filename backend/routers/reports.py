import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import Repository, User, Report
from schemas.reports import ReportPageResponse, ReportResponse
from services import github, analyze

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


@router.post("/{repo_id}/analyze", response_model=ReportResponse)
def analyze_repo(
    repo_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repo = get_user_repo(db, repo_id, user)

    try:
        paths = analyze.clean(github.get_file_paths(repo.owner, repo.name))
        dependency_texts = github.get_files(repo.owner, repo.name, analyze.dependency_files(paths))
        route_texts = github.get_files(repo.owner, repo.name, analyze.route_files(paths))
    except httpx.HTTPError:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Could not reach GitHub")

    score, findings = analyze.analyze_dependencies(dependency_texts)

    report = Report(
        repository_id=repo.id,
        file_count=len(paths),
        route_count=analyze.count_routes(route_texts),
        scores=[{"name": "Dependencies", "score": score}] if score is not None else [],
        findings=findings,
    )
    
    db.add(report)
    db.commit()
    db.refresh(report)
    
    return report
