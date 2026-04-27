from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id             = Column(Integer, primary_key=True, index=True)
    email          = Column(String, unique=True, nullable=False, index=True)
    name           = Column(String, nullable=True)
    hashed_password= Column(String, nullable=True)
    role           = Column(String, default="employee")   # admin | manager | employee
    department_id  = Column(Integer, ForeignKey("departments.id"), nullable=True)
    department     = Column(String, nullable=True)        # denormalized for quick access
    risk_score     = Column(Integer, default=0)
    is_active      = Column(Boolean, default=True)
    is_demo        = Column(Boolean, default=False)
    repeat_offender= Column(Boolean, default=False)
    created_at     = Column(DateTime, default=datetime.utcnow)
    last_seen      = Column(DateTime, nullable=True)

    # Extension heartbeat
    ext_last_seen  = Column(DateTime, nullable=True)
    ext_version    = Column(String, nullable=True)
    ext_active     = Column(Boolean, default=False)
