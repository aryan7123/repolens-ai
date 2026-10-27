import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from database.conn import get_db
from models import User
from schemas.architecture import ArchitectureResponse
from services import analyze, architecture, github
from services.repos import get_user_repo

router = APIRouter(prefix="/repos", tags=["Architecture"])


@router.get("/{repo_id}/architecture", response_model=ArchitectureResponse)
def get_architecture(
    repo_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    repo = get_user_repo(db, repo_id, user)

    try:
        paths = analyze.clean(github.get_file_paths(repo.owner, repo.name))
        groups = architecture.group_by_layer(paths)
        api_texts = github.get_files(repo.owner, repo.name, groups["API"][:10])
    except httpx.HTTPError:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Could not reach GitHub")

    return {
        "layers": architecture.build_layers(groups),
        "bottlenecks": architecture.find_bottlenecks(groups, api_texts),
    }
