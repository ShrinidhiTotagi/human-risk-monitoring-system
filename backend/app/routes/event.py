from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from pydantic import BaseModel
from typing import Optional
import json

from app.database import SessionLocal
from app.models.user import User
from app.models.behavior_log import BehaviorLog
from app.ml.ml_service import predict_url

router = APIRouter(prefix="/api")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

RISK_MAP = {
    "CREDENTIAL_SUBMIT":    50,
    "COOKIE_HARVEST":       20,
    "SUSPICIOUS_NETWORK":   15,
    "LOGIN_FLOW_DETECTED":  12,
    "CLIPBOARD_COPY":       10,
    "DOWNLOAD_ATTEMPT":     10,
    "TRACKER_DETECTED":      5,
    "PASSWORD_INTERACTION":  4,
    "PASSWORD_FIELD_FOCUS":  3,
    "PHISH_REPORTED":        0,
    "LINK_CLICK":            0,
    "PAGE_VISIT":            0,
}

PHISHING_KEYWORDS = [
    "paypa1", "micros0ft", "amaz0n", "g00gle", "faceb00k",
    "secure-verify", "account-confirm", "login-verify", "verify-account",
    "update-billing", "suspended-account", "otp-verify",
    "password-reset-portal", "it-portal-reset", "chase-secure-otp",
    "company-support.net", "bank-verify",
]

class RichEvent(BaseModel):
    user_id: int
    event: str
    url: str = ""
    details: Optional[dict] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None

class HeartbeatPayload(BaseModel):
    user_id: int
    version: str = "4.0"

class PhishReportPayload(BaseModel):
    user_id: int
    url: str
    page_title: str = ""


@router.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@router.post("/extension/heartbeat")
def extension_heartbeat(body: HeartbeatPayload, db: Session = Depends(get_db)):
    """Called by extension every 60s to track active status."""
    user = db.query(User).filter(User.id == body.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.ext_last_seen = datetime.utcnow()
    user.ext_version = body.version
    user.ext_active = True
    user.last_seen = datetime.utcnow()
    db.commit()
    return {"status": "ok", "user_id": user.id}


@router.post("/extension/report-phish")
def report_phish(body: PhishReportPayload, db: Session = Depends(get_db)):
    """User reports a suspicious page from the extension popup."""
    user = db.query(User).filter(User.id == body.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    log = BehaviorLog(
        user_id=user.id,
        event_type="PHISH_REPORTED",
        url=body.url,
        prediction=0,
        risk_added=0,
        timestamp=datetime.utcnow(),
    )
    log.set_details({"page_title": body.page_title, "reported_by_user": True, "confidence": "user_reported"})
    db.add(log)
    db.commit()
    return {"status": "reported", "message": "Thank you for reporting. Our team will review this."}


@router.post("/log-event")
def log_event(user_id: int, event: str, url: str = "", db: Session = Depends(get_db)):
    return _process_event(db, user_id, event, url, None)


@router.post("/log-rich-event")
def log_rich_event(body: RichEvent, db: Session = Depends(get_db)):
    return _process_event(db, body.user_id, body.event, body.url, body.details)


def _process_event(db, user_id, event, url, details):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    risk_score = 0
    prediction = 0

    if url:
        try:
            prediction = predict_url(url)
            risk_score += 40 if prediction == 1 else 1
        except Exception as e:
            print("ML Error:", e)

    risk_score += RISK_MAP.get(event, 0)

    # Confidence multiplier for login-related events
    if details and event in ("CREDENTIAL_SUBMIT", "LOGIN_FLOW_DETECTED", "PASSWORD_INTERACTION"):
        confidence = details.get("confidence", "high")
        if confidence == "medium" and event == "CREDENTIAL_SUBMIT":
            risk_score = max(1, risk_score - 15)
        elif confidence == "low":
            risk_score = max(1, risk_score // 3)

    if details:
        # Sensitive cookies
        cookies = details.get("cookies", [])
        sensitive_kw = ["session", "auth", "token", "jwt", "login", "user", "account", "sid", "csrf"]
        if any(any(s in c.lower() for s in sensitive_kw) for c in cookies):
            risk_score += 10
        if details.get("sensitive_cookie_count", 0) > 3:
            risk_score += 5

        # Tracker hits from details
        tracker_count = details.get("tracker_count", 0)
        if tracker_count > 0:
            risk_score += min(tracker_count * 3, 15)

        # Network requests with trackers
        network = details.get("network_requests", [])
        trackers = ["doubleclick", "facebook.com/tr", "google-analytics", "hotjar", "mixpanel"]
        tracker_hits = sum(1 for r in network if any(t in r.get("url", "") for t in trackers))
        if tracker_hits > 0:
            risk_score += min(tracker_hits * 2, 10)

        # Phishing URL flag from extension
        if details.get("is_phishing_url"):
            risk_score += 30

        # Suspicious page flags
        flags = details.get("flags", [])
        if len(flags) > 0:
            risk_score += min(len(flags) * 5, 20)

        # Password field focused on external site
        if details.get("password_field_focused") and url and "localhost" not in url:
            risk_score += 5

    user.risk_score = max(user.risk_score - 2, 0)
    user.risk_score = min(user.risk_score + risk_score, 100)

    log = BehaviorLog(
        user_id=user.id,
        event_type=event,
        url=url,
        prediction=prediction,
        risk_added=risk_score,
        timestamp=datetime.utcnow()
    )
    log.set_details(details)
    db.add(log)
    db.commit()

    return {
        "message": "Event logged",
        "prediction": prediction,
        "added_score": risk_score,
        "total_score": user.risk_score
    }


@router.get("/user-data")
def get_user_data(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    logs = db.query(BehaviorLog).filter(
        BehaviorLog.user_id == user_id
    ).order_by(BehaviorLog.timestamp.desc()).limit(100).all()

    return {
        "user_id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "department": user.department,
        "risk_score": user.risk_score,
        "logs": [
            {
                "id": log.id,
                "event": log.event_type,
                "url": log.url,
                "risk": log.risk_added,
                "prediction": log.prediction,
                "details": log.get_details(),
                "time": log.timestamp.strftime("%Y-%m-%d %H:%M:%S")
            }
            for log in logs
        ]
    }


@router.get("/profile")
def get_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    all_logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id).all()
    total_events = len(all_logs)
    phishing_caught = sum(1 for l in all_logs if l.prediction == 1)
    creds_submitted = sum(1 for l in all_logs if l.event_type == "CREDENTIAL_SUBMIT")
    total_risk_accumulated = sum(l.risk_added for l in all_logs)

    return {
        "id": user.id,
        "email": user.email,
        "name": user.name or "",
        "role": user.role or "",
        "department": user.department or "",
        "risk_score": user.risk_score,
        "stats": {
            "total_events": total_events,
            "phishing_caught": phishing_caught,
            "creds_submitted": creds_submitted,
            "total_risk_accumulated": total_risk_accumulated,
        }
    }


@router.put("/profile")
def update_profile(user_id: int, body: ProfileUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if body.name is not None:
        user.name = body.name
    if body.email is not None:
        user.email = body.email
    if body.role is not None:
        user.role = body.role
    if body.department is not None:
        user.department = body.department
    db.commit()
    return {"message": "Profile updated"}


@router.get("/top-domains")
def get_top_domains(user_id: int, db: Session = Depends(get_db)):
    logs = db.query(BehaviorLog).filter(
        BehaviorLog.user_id == user_id,
        BehaviorLog.url != "",
        BehaviorLog.url != None
    ).all()

    domain_risk = {}
    domain_count = {}
    for log in logs:
        try:
            from urllib.parse import urlparse
            domain = urlparse(log.url).netloc or log.url
            domain_risk[domain] = domain_risk.get(domain, 0) + log.risk_added
            domain_count[domain] = domain_count.get(domain, 0) + 1
        except:
            pass

    sorted_domains = sorted(domain_risk.items(), key=lambda x: x[1], reverse=True)[:8]
    return [
        {"domain": d, "total_risk": r, "visits": domain_count.get(d, 0)}
        for d, r in sorted_domains
    ]


@router.get("/heatmap")
def get_heatmap(user_id: int, db: Session = Depends(get_db)):
    logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id).all()
    hours = {str(h): 0 for h in range(24)}
    for log in logs:
        h = str(log.timestamp.hour)
        hours[h] = hours.get(h, 0) + log.risk_added
    return [{"hour": int(h), "risk": v} for h, v in hours.items()]


@router.get("/sim-stats")
def get_sim_stats(user_id: int, db: Session = Depends(get_db)):
    logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id).all()
    sim_urls = {
        "paypal":    "paypa1",
        "microsoft": "micros0ft",
        "amazon":    "amaz0n",
        "bank":      "chase-secure-otp",
        "it":        "company-it-portal",
    }
    results = {}
    for sim, keyword in sim_urls.items():
        sim_logs = [l for l in logs if keyword in (l.url or "")]
        clicked = any(l.event_type == "LINK_CLICK" for l in sim_logs)
        submitted = any(l.event_type == "CREDENTIAL_SUBMIT" for l in sim_logs)
        results[sim] = {"clicked": clicked, "submitted": submitted}
    return results



@router.post("/reset-session")
def reset_session(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id).delete()
    user.risk_score = 0
    db.commit()
    return {"message": "Session reset", "user_id": user_id}


@router.post("/create-user")
def create_user(email: str, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        return {"id": existing.id, "email": existing.email, "risk_score": existing.risk_score}
    user = User(email=email, risk_score=0)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "email": user.email, "risk_score": user.risk_score}
