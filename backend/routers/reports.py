import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import Repository, User, Report
from schemas.reports import ReportPageResponse, ReportResponse, HistoryPoint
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

        readme_path = next((p for p in paths if p.lower() == "readme.md"), None)
        wanted = analyze.dependency_files(paths) + ([readme_path] if readme_path else [])
        texts = github.get_files(repo.owner, repo.name, wanted)
        readme = texts.pop(readme_path, None) if readme_path else None   # what is left are the dependency files

        route_texts = github.get_files(repo.owner, repo.name, analyze.route_files(paths))

    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not reach GitHub")

    dep_score, dep_findings = analyze.analyze_dependencies(texts)
    doc_score, doc_findings = analyze.analyze_documentation(paths, readme)
    test_score, test_findings = analyze.analyze_tests(paths)
    arch_score, arch_findings = analyze.analyze_architecture(paths)

    security_findings = None   # becomes a list of findings once the security checks exist
    sec_score = analyze.analyze_security(security_findings)

    results = [
        ("Dependencies", dep_score), ("Documentation", doc_score), ("Tests", test_score),
        ("Architecture", arch_score), ("Security", sec_score),
    ]

    report = Report(
        repository_id=repo.id,
        file_count=len(paths),
        route_count=analyze.count_routes(route_texts),
        scores=[{"name": name, "score": s} for name, s in results if s is not None],
        findings=dep_findings + doc_findings + test_findings + arch_findings + (security_findings or []),
    )

    db.add(report)
    db.commit()
    
    db.refresh(report)
    
    return report


@router.get("/{repo_id}/history", response_model=list[HistoryPoint])
def get_history(
    repo_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repo = get_user_repo(db, repo_id, user)
    rows = db.scalars(
        select(Report)
        .where(Report.repository_id == repo.id)
        .order_by(Report.analyzed_at.desc())
        .limit(20)
    ).all()
    return list(reversed(rows))   # oldest first, so the chart reads left to right

