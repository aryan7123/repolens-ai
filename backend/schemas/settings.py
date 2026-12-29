from pydantic import BaseModel

class getUserSettings(BaseModel):
    id: int
    name: str
    email: str
    is_email_verified: bool
    has_password: bool

class updateUserSettings(BaseModel):
    name: str | None = None
    email: str | None = None
    password: str | None = None
