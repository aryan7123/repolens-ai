from pydantic import BaseModel, Field

class GenerateTestRequest(BaseModel):
    code: str
    
class GenerateTestResponse(BaseModel):
    unit: str = Field(alias="Unit")
    integration: str = Field(alias="Integration")
    api: str = Field(alias="API")
    edge_cases: str = Field(alias="Edge cases")
    