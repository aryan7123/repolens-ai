import secrets
from datetime import datetime, timedelta
from models.user import User

def set_verification_code(user: User) -> str:
  code = f"{secrets.randbelow(1_000_000):06d}"

  user.verification_code = code
  user.verification_expiry = datetime.utcnow() + timedelta(minutes=10)

  return code
