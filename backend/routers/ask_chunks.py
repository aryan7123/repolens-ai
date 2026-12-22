from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from database.conn import get_db
from models.chunks import Chunk
from models.user import User
from services import ai
from auth.auth import get_current_user
from services.rate_limit import rate_limit
from services.repos import get_user_repo
from services.rag import rag
from pydantic import BaseModel

class AskRequest(BaseModel):
    question: str

router = APIRouter(prefix="/repos", tags=["Ask Chunk"])

@router.post("/{repo_id}/ask", dependencies=[Depends(rate_limit("ask", 10, 60))])
def ask_repo(repo_id: int, data: AskRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    repo = get_user_repo(db, repo_id, user)
    question = data.question.strip()

    if not question or len(question) > 500:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ask a question (max 500 characters)")

    top = db.scalars(
        select(Chunk)
        .where(Chunk.repository_id == repo.id)
        .order_by(Chunk.embedding.cosine_distance(rag.embed_query(question)))   # the search itself
        .limit(5)
    ).all()
    
    if not top:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Index this repository first")

    return {
        "answer": ai.answer_question(question, top),
        "sources": [{"path": c.path, "start_line": c.start_line, "end_line": c.end_line} for c in top],
    }
