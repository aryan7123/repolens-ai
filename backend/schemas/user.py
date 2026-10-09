from pydantic import BaseModel, EmailStr, Field

class SignupCredentials(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=255)


class LoginCredentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=255)
    