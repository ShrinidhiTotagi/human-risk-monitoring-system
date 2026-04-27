from sqlalchemy import Column, Integer, String, Float
from app.database import Base

class Department(Base):
    __tablename__ = "departments"

    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String, unique=True, nullable=False)
    risk_score   = Column(Float, default=0.0)
    member_count = Column(Integer, default=0)
