from sqlalchemy import Column, Integer, String, DateTime, Text, Float
from datetime import datetime
import json
from app.database import Base

class BehaviorLog(Base):
    __tablename__ = "behavior_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    event_type = Column(String)
    url = Column(String)
    domain = Column(String)
    prediction = Column(Integer)
    risk_added = Column(Integer)
    confidence = Column(Float, default=1.0)
    reasons = Column(Text)       # stored as JSON string
    details = Column(Text, nullable=True)  # stored as JSON string
    tab_id = Column(Integer)
    extension_version = Column(String(20))
    timestamp = Column(DateTime, default=datetime.utcnow)

    def set_reasons(self, value):
        self.reasons = json.dumps(value) if value is not None else None

    def get_reasons(self):
        if self.reasons is None:
            return []
        if isinstance(self.reasons, list):
            return self.reasons
        try:
            return json.loads(self.reasons)
        except Exception:
            return []

    def set_details(self, value):
        self.details = json.dumps(value) if value is not None else None

    def get_details(self):
        if self.details is None:
            return None
        if isinstance(self.details, dict):
            return self.details
        try:
            return json.loads(self.details)
        except Exception:
            return None
