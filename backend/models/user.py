from datetime import datetime

from sqlalchemy import String, DateTime
from sqlalchemy.orm import Mapped, mapped_column

from database.conn import Base

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
    )
    password: Mapped[str] = mapped_column(String(255), nullable=False)
    verification_code: Mapped[str] = mapped_column(String(255), nullable=True)
    verfication_expiry: Mapped[datetime] = mapped_column(DateTime, default=datetime.now, nullable=True)
    reset_password_code: Mapped[str] = mapped_column(String(255), nullable=True)
    reset_expiry: Mapped[datetime] = mapped_column(DateTime, default=datetime.now, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.now,
    )
    