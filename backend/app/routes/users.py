from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from typing import Optional
import json
from app.services.auth import get_db, get_current_user, require_manager, require_admin
from app.models.user import User
from app.models.behavior_log import BehaviorLog
from app.models.department import Department
from app.services.risk import get_risk_band, explain_score

router = APIRouter(prefix="/api/users", tags=["users"])

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None

@router.get("")
def list_users(
    dept: Optional[str] = None,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    q = db.query(User).filter(User.is_active == True)
    if current_user.role == "manager":
        q = q.filter(User.department == current_user.department)
    elif dept:
        q = q.filter(User.department == dept)
    users = q.order_by(User.risk_score.desc()).all()
    return [_user_summary(u, db) for u in users]

@router.get("/departments")
def list_departments(
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    depts = db.query(Department).all()
    result = []
    for d in depts:
        users = db.query(User).filter(User.department == d.name, User.is_active == True).all()
        avg_risk = sum(u.risk_score for u in users) / max(len(users), 1)
        result.append({
            "id": d.id, "name": d.name,
            "member_count": len(users),
            "avg_risk": round(avg_risk, 1),
            "risk_band": get_risk_band(int(avg_risk))["band"],
            "risk_color": get_risk_band(int(avg_risk))["color"],
        })
    return result

@router.get("/{user_id}")
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role == "employee" and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id)\
             .order_by(BehaviorLog.timestamp.desc()).limit(50).all()
    band = get_risk_band(user.risk_score)

    return {
        "id": user.id, "email": user.email, "name": user.name,
        "role": user.role, "department": user.department,
        "risk_score": user.risk_score,
        "risk_band": band["band"], "risk_color": band["color"],
        "risk_icon": band["icon"],
        "repeat_offender": user.repeat_offender,
        "ext_active": user.ext_active,
        "ext_last_seen": user.ext_last_seen.isoformat() if user.ext_last_seen else None,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "last_seen": user.last_seen.isoformat() if user.last_seen else None,
        "stats": _user_stats(user_id, db),
        "recent_logs": [_log_dict(l) for l in logs],
    }

@router.put("/{user_id}")
def update_user(
    user_id: int,
    body: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role == "employee" and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Not found")
    if body.name is not None:       user.name = body.name
    if body.email is not None:      user.email = body.email
    if body.department is not None: user.department = body.department
    if body.role is not None and current_user.role == "admin":
        user.role = body.role
    db.commit()
    return {"message": "Updated"}

def _user_summary(u: User, db: Session):
    band = get_risk_band(u.risk_score)
    return {
        "id": u.id, "email": u.email, "name": u.name,
        "role": u.role, "department": u.department,
        "risk_score": u.risk_score,
        "risk_band": band["band"], "risk_color": band["color"],
        "risk_icon": band["icon"],
        "repeat_offender": u.repeat_offender,
        "ext_active": u.ext_active,
        "ext_last_seen": u.ext_last_seen.isoformat() if u.ext_last_seen else None,
    }

def _user_stats(user_id: int, db: Session):
    logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user_id).all()
    return {
        "total_events":    len(logs),
        "phishing_hits":   sum(1 for l in logs if l.prediction == 1),
        "cred_submits":    sum(1 for l in logs if l.event_type == "CREDENTIAL_SUBMIT"),
        "trackers":        sum(1 for l in logs if l.event_type == "TRACKER_DETECTED"),
        "downloads":       sum(1 for l in logs if l.event_type == "DOWNLOAD_ATTEMPT"),
        "total_risk_accumulated": sum(l.risk_added for l in logs),
    }

def _log_dict(log: BehaviorLog):
    return {
        "id": log.id, "event": log.event_type, "url": log.url,
        "risk": log.risk_added, "prediction": log.prediction,
        "details": log.get_details(),
        "time": log.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
    }
