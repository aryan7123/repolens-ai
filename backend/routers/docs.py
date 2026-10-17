import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import User
from schemas.docs import DocsRequest, DocsResponse
from services import ai, analyze, docs, github
from services.repos import get_user_repo

router = APIRouter(prefix="/docs", tags=["Docs"])

@router.post("", response_model=DocsResponse)
def generate_docs(
    data: DocsRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repo = get_user_repo(db, data.repo_id, user)

    try:
        paths = analyze.clean(github.get_file_paths(repo.owner, repo.name))
        files = github.get_files(repo.owner, repo.name, docs.pick_files(paths, data.doc_type))
    except httpx.HTTPError:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not reach GitHub")

    content = ai.generate_docs(data.doc_type, paths, files)
    return {"doc_type": data.doc_type, "content": content}

