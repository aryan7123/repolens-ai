from pydantic import BaseModel
from typing import Literal
from schemas.reports import Finding

class PullRequestItem(BaseModel):
    number: int
    title: str
    author: str

class PullRequestReview(BaseModel):
    number: int
    title: str
    findings: list[Finding]
    note: str | None = None

class AIFinding(BaseModel):
    level: Literal["high", "medium", "low", "good"]
    title: str
    file: str
    quote: str


class AIReview(BaseModel):
    findings: list[AIFinding]
