from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from datetime import datetime
from app.database import Base

class Campaign(Base):
    __tablename__ = "campaigns"

    id             = Column(Integer, primary_key=True, index=True)
    name           = Column(String, nullable=False)
    template       = Column(String, nullable=False)   # paypal | microsoft | amazon | bank | it
    difficulty     = Column(String, default="medium") # easy | medium | hard
    status         = Column(String, default="draft")  # draft | active | completed | paused
    target_dept    = Column(String, nullable=True)    # null = all departments
    created_by     = Column(Integer, ForeignKey("users.id"), nullable=True)
    start_date     = Column(DateTime, nullable=True)
    end_date       = Column(DateTime, nullable=True)
    created_at     = Column(DateTime, default=datetime.utcnow)
    description    = Column(Text, nullable=True)

    # Aggregate metrics (updated on each result)
    sent_count      = Column(Integer, default=0)
    opened_count    = Column(Integer, default=0)
    clicked_count   = Column(Integer, default=0)
    submitted_count = Column(Integer, default=0)
    reported_count  = Column(Integer, default=0)
    resisted_count  = Column(Integer, default=0)


class CampaignResult(Base):
    __tablename__ = "campaign_results"

    id          = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    user_id     = Column(Integer, ForeignKey("users.id"), nullable=False)
    status      = Column(String, default="sent")  # sent | opened | clicked | submitted | reported | resisted
    clicked_at  = Column(DateTime, nullable=True)
    submitted_at= Column(DateTime, nullable=True)
    reported_at = Column(DateTime, nullable=True)
    time_to_click_seconds = Column(Integer, nullable=True)
    created_at  = Column(DateTime, default=datetime.utcnow)
