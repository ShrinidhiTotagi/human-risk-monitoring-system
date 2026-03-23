from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from app.database import Base

class BehaviorLog(Base):
    __tablename__ = "behavior_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    event_type = Column(String)
    url = Column(String)
    prediction = Column(Integer)
    risk_added = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)