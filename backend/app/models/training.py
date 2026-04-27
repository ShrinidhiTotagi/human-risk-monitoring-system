from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from datetime import datetime
from app.database import Base

class TrainingModule(Base):
    __tablename__ = "training_modules"

    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String, nullable=False)
    category    = Column(String, nullable=False)  # phishing | password | browser | mfa | links
    description = Column(Text, nullable=True)
    duration_min= Column(Integer, default=5)
    difficulty  = Column(String, default="beginner")
    content     = Column(Text, nullable=True)     # JSON array of lesson steps


class TrainingAssignment(Base):
    __tablename__ = "training_assignments"

    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id"), nullable=False)
    module_id   = Column(Integer, ForeignKey("training_modules.id"), nullable=False)
    status      = Column(String, default="assigned")  # assigned | in_progress | completed | overdue
    assigned_at = Column(DateTime, default=datetime.utcnow)
    due_date    = Column(DateTime, nullable=True)
    completed_at= Column(DateTime, nullable=True)
    trigger     = Column(String, nullable=True)  # campaign_fail | high_risk | manual | scheduled
    score       = Column(Integer, nullable=True)  # quiz score 0-100
