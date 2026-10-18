from pydantic import EmailStr, BaseModel

class SendEmailRequest(BaseModel):
    email: EmailStr

