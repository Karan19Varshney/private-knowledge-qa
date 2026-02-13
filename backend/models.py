from sqlalchemy import Column, Integer, String, DateTime, Float
from datetime import datetime, timezone
from database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)  # stored filename (uuid-based)
    original_filename = Column(String, nullable=False)  # user-facing name
    file_size = Column(Integer, default=0)  # bytes
    chunk_count = Column(Integer, default=0)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "filename": self.filename,
            "original_filename": self.original_filename,
            "file_size": self.file_size,
            "chunk_count": self.chunk_count,
            "upload_date": self.upload_date.isoformat() if self.upload_date else None,
        }
