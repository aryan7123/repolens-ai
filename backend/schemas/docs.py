from pydantic import BaseModel
from typing import Literal

DocType = Literal["README", "API docs", "Architecture", "Setup", "Environment variables"]

class DocsRequest(BaseModel):
    repo_id: int
    doc_type: DocType

class DocsResponse(BaseModel):
    doc_type: DocType
    content: str

    