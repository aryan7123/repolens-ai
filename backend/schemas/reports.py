from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict
from schemas.repositories import RepositoriesResponse

class Score(BaseModel):
    name: str
    score: int


class Finding(BaseModel):
    level: Literal["high", "medium", "low", "good"]
    title: str
    evidence: str


class ReportResponse(BaseModel):
    analyzed_at: datetime
    file_count: int
    route_count: int
    scores: list[Score]
    findings: list[Finding]
    
    model_config = ConfigDict(from_attributes=True)


class ReportPageResponse(BaseModel):
    repo: RepositoriesResponse
    report: ReportResponse | None
    
class HistoryPoint(BaseModel):
    analyzed_at: datetime
    scores: list[Score]

    model_config = ConfigDict(from_attributes=True)
    