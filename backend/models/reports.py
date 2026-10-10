
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from database.conn import Base

class Report(Base):
    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(primary_key=True)

    repository_id: Mapped[int] = mapped_column(
        ForeignKey("repositories.id"),
        index=True,
        nullable=False,
    )

    file_count: Mapped[int] = mapped_column(nullable=False)
    route_count: Mapped[int] = mapped_column(nullable=False)

    scores: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    findings: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    analyzed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
