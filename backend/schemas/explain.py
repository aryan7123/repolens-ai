from pydantic import BaseModel, ConfigDict

class ExplainRequest(BaseModel):
    code: str
    
class ExplainResponse(BaseModel):
    summary: str
    dependencies: list[str]
    problems: list[str]
    performance: list[str]
    tests: list[str]
    
    model_config = ConfigDict(from_attributes=True)
