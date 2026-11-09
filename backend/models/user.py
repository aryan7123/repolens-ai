
from datetime import datetime

from sqlalchemy import Boolean, DateTime, String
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

    password: Mapped[str | None] = mapped_column(String(255), nullable=True)

    verification_code: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    verification_expiry: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )

    is_email_verified: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    reset_password_code: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    reset_expiry: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.now,
        nullable=False,
    )
