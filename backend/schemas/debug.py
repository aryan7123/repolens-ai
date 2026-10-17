from typing import Literal
from pydantic import BaseModel

class DebugRequest(BaseModel):
    error: str


class Cause(BaseModel):
    title: str
    confidence: Literal["High", "Medium", "Low"]
    evidence: str


class Commit(BaseModel):
    hash: str
    message: str


class DebugAnalysis(BaseModel):
    """What the AI returns. It validates the model's JSON and nothing else."""
    causes: list[Cause]


class DebugResponse(BaseModel):
    """What the API returns to the frontend. Matches DebugResult in lib/mock.ts."""
    causes: list[Cause]
    files: list[str]
    commits: list[Commit]
    
