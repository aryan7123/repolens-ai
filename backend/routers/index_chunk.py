import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, delete
from database.conn import get_db
from services import analyze
from models.chunks import Chunk
from models.user import User
from auth.auth import get_current_user
from services.rate_limit import rate_limit
from services.repos import get_user_repo
from services.rag import rag
from services import github

INDEX_EXT = (".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".md")

router = APIRouter(prefix="/repos", tags=["Index Chunk"])

@router.post("/{repo_id}/index", dependencies=[Depends(rate_limit("index", 3, 3600))])
def index_repo(repo_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    
    try:
        paths = analyze.clean(github.get_file_paths(repo.owner, repo.name))
        wanted = [p for p in paths if p.endswith(INDEX_EXT)][:100]
        files = github.get_files(repo.owner, repo.name, wanted)
    except httpx.HTTPError:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Could not reach GitHub")

    chunks = [c for path, text in files.items() for c in rag.chunk_file(path, text[:20000])]
    vectors = rag.embed([f"{c['path']}\n{c['content']}" for c in chunks])   # the path helps matching

    db.execute(delete(Chunk).where(Chunk.repository_id == repo.id))   # re-indexing replaces the old chunks
    db.add_all(Chunk(repository_id=repo.id, embedding=v, **c) for c, v in zip(chunks, vectors))
    db.commit()

    return {"chunks": len(chunks)}

