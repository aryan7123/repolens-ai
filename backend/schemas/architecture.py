from pydantic import BaseModel

class Layer(BaseModel):
    name: str
    detail: str

class Bottleneck(BaseModel):
    title: str
    evidence: str

class ArchitectureResponse(BaseModel):
    layers: list[Layer]
    bottlenecks: list[Bottleneck]

