from sqlalchemy import Column, Integer, Boolean, String, DateTime, ForeignKey
from datetime import datetime
from app.database import Base

class ExtensionHealth(Base):
    __tablename__ = 'extension_health'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    extension_version = Column(String(20))
    last_heartbeat = Column(DateTime, default=datetime.utcnow)
    is_online = Column(Boolean, default=True)
    queue_size = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
