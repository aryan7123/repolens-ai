from fastapi import APIRouter, Depends, HTTPException, status

from auth.auth import get_current_user
from models import User
from schemas.explain import ExplainRequest, ExplainResponse
from services.ai import explain_code

router = APIRouter(prefix="/explain", tags=["Explain"])

MAX_CODE_LENGTH = 5000

@router.post("", response_model=ExplainResponse)
def generate_explanation(data: ExplainRequest, user: User = Depends(get_current_user)):
    code = data.code.strip()

    if not code:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Paste some code first")
    if len(code) > MAX_CODE_LENGTH:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Code is too long (max {MAX_CODE_LENGTH} characters)")

    return explain_code(code)
