from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.services.auth import get_db, get_current_user, require_manager
from app.models.user import User
from app.models.incident import Incident
from app.models.behavior_log import BehaviorLog
import json

router = APIRouter(prefix="/api/incidents", tags=["incidents"])

class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    analyst_note: Optional[str] = None

@router.get("")
def list_incidents(
    dept: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    q = db.query(Incident)
    if severity: q = q.filter(Incident.severity == severity)
    if status:   q = q.filter(Incident.status == status)
    incidents = q.order_by(Incident.created_at.desc()).all()
    users = {u.id: u for u in db.query(User).all()}
    result = []
    for inc in incidents:
        u = users.get(inc.user_id)
        if current_user.role == "manager" and (not u or u.department != current_user.department):
            continue
        if dept and (not u or u.department != dept):
            continue
        result.append(_inc_dict(inc, u))
    return result

@router.get("/{incident_id}")
def get_incident(
    incident_id: int,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Not found")
    user = db.query(User).filter(User.id == inc.user_id).first()
    logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == inc.user_id)\
             .order_by(BehaviorLog.timestamp.desc()).limit(30).all()
    return {
        **_inc_dict(inc, user),
        "timeline": [
            {
                "id": l.id, "event": l.event_type, "url": l.url,
                "risk": l.risk_added, "prediction": l.prediction,
                "details": json.loads(l.details) if l.details else None,
                "time": l.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            }
            for l in logs
        ]
    }

@router.put("/{incident_id}")
def update_incident(
    incident_id: int,
    body: IncidentUpdate,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Not found")
    if body.status:
        inc.status = body.status
        if body.status == "resolved":
            inc.resolved_at = datetime.utcnow()
    if body.analyst_note is not None:
        inc.analyst_note = body.analyst_note
    db.commit()
    return {"message": "Updated"}

def _inc_dict(inc: Incident, user: Optional[User]):
    return {
        "id": inc.id, "title": inc.title,
        "severity": inc.severity, "status": inc.status,
        "analyst_note": inc.analyst_note,
        "created_at": inc.created_at.isoformat() if inc.created_at else None,
        "resolved_at": inc.resolved_at.isoformat() if inc.resolved_at else None,
        "user": {"id": user.id, "name": user.name, "email": user.email,
                 "department": user.department} if user else None,
    }
