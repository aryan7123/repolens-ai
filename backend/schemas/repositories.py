from datetime import datetime
from pydantic import BaseModel, ConfigDict

class AddRepositories(BaseModel):
    url: str                     

class RepositoriesResponse(BaseModel):
    id: int                      
    url: str
    owner: str                    
    name: str                     
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
