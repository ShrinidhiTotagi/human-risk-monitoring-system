from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import SessionLocal
from app.models.user import User
from app.models.behavior_log import BehaviorLog
from app.ml.ml_service import predict_url

router = APIRouter(prefix="/api")

# ✅ DB dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# 🔥 LOG EVENT (FINAL SMART VERSION)
@router.post("/log-event")
def log_event(user_id: int, event: str, url: str = "", db: Session = Depends(get_db)):

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    risk_score = 0
    prediction = 0

    # 🔥 1. ML BASED SCORING
    if url:
        try:
            prediction = int(predict_url(url))  # 1 = phishing

            if prediction == 1:
                risk_score += 40   # 🚨 phishing
            else:
                risk_score += 1    # ✅ small normal browsing effect

        except Exception as e:
            print("ML Error:", e)
            prediction = 0

    # 🔥 2. BEHAVIOR SCORING
    if event == "CREDENTIAL_SUBMIT":
        risk_score += 50  # 🚨 high risk

    # 🔥 3. DECAY (VERY IMPORTANT)
    user.risk_score = max(user.risk_score - 2, 0)

    # 🔥 4. FINAL UPDATE
    user.risk_score = min(user.risk_score + risk_score, 100)

    # 🔥 5. SAVE LOG
    log = BehaviorLog(
        user_id=user.id,
        event_type=event,
        url=url,
        prediction=prediction,
        risk_added=risk_score,
        timestamp=datetime.utcnow()
    )

    db.add(log)
    db.commit()

    return {
        "message": "Event logged",
        "prediction": prediction,
        "added_score": risk_score,
        "total_score": user.risk_score
    }


# ✅ GET USER DATA (MISSING PART — NOW FIXED)
@router.get("/user-data")
def get_user_data(user_id: int, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    logs = db.query(BehaviorLog).filter(
        BehaviorLog.user_id == user_id
    ).order_by(BehaviorLog.timestamp.desc()).all()

    return {
        "risk_score": user.risk_score,
        "logs": [
            {
                "event": log.event_type,
                "url": log.url,
                "risk": log.risk_added,
                "prediction": log.prediction,
                "time": str(log.timestamp)
            }
            for log in logs
        ]
    }