from sqlalchemy import Column, Integer, Boolean, String, DateTime, ForeignKey
from datetime import datetime
from app.database import Base

class ConsentRecord(Base):
    __tablename__ = 'consent_records'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    consent_given = Column(Boolean, default=False)
    consent_timestamp = Column(DateTime)
    revoked_timestamp = Column(DateTime)
    ip_address = Column(String(50))
    user_agent = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
