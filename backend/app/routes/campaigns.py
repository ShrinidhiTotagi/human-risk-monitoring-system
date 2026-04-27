from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.services.auth import get_db, get_current_user, require_manager, require_admin
from app.models.user import User
from app.models.campaign import Campaign, CampaignResult

router = APIRouter(prefix="/api/campaigns", tags=["campaigns"])

class CampaignCreate(BaseModel):
    name: str
    template: str
    difficulty: str = "medium"
    target_dept: Optional[str] = None
    start_date: Optional[str] = None
    description: Optional[str] = None

class CampaignResultUpdate(BaseModel):
    user_id: int
    status: str  # clicked | submitted | reported | resisted

@router.get("")
def list_campaigns(
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    camps = db.query(Campaign).order_by(Campaign.created_at.desc()).all()
    return [_camp_dict(c) for c in camps]

@router.post("")
def create_campaign(
    body: CampaignCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    camp = Campaign(
        name=body.name, template=body.template, difficulty=body.difficulty,
        target_dept=body.target_dept, created_by=current_user.id,
        description=body.description,
        start_date=datetime.fromisoformat(body.start_date) if body.start_date else datetime.utcnow(),
        status="active",
    )
    db.add(camp)
    db.flush()

    # Auto-assign to target users
    q = db.query(User).filter(User.is_active == True)
    if body.target_dept:
        q = q.filter(User.department == body.target_dept)
    users = q.all()
    for u in users:
        db.add(CampaignResult(campaign_id=camp.id, user_id=u.id, status="sent"))
    camp.sent_count = len(users)
    db.commit()
    return _camp_dict(camp)

@router.get("/{campaign_id}")
def get_campaign(
    campaign_id: int,
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    camp = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    results = db.query(CampaignResult).filter(CampaignResult.campaign_id == campaign_id).all()
    users = {u.id: u for u in db.query(User).all()}
    return {
        **_camp_dict(camp),
        "results": [
            {
                "user_id": r.user_id,
                "user_name": users.get(r.user_id, User()).name or "Unknown",
                "user_dept": users.get(r.user_id, User()).department or "",
                "status": r.status,
                "time_to_click": r.time_to_click_seconds,
                "clicked_at": r.clicked_at.isoformat() if r.clicked_at else None,
            }
            for r in results
        ]
    }

@router.post("/{campaign_id}/result")
def record_result(
    campaign_id: int,
    body: CampaignResultUpdate,
    db: Session = Depends(get_db)
):
    camp = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not camp:
        raise HTTPException(status_code=404, detail="Not found")
    result = db.query(CampaignResult).filter(
        CampaignResult.campaign_id == campaign_id,
        CampaignResult.user_id == body.user_id
    ).first()
    if not result:
        result = CampaignResult(campaign_id=campaign_id, user_id=body.user_id)
        db.add(result)
    result.status = body.status
    now = datetime.utcnow()
    if body.status == "clicked":
        result.clicked_at = now
        camp.clicked_count = (camp.clicked_count or 0) + 1
    elif body.status == "submitted":
        result.submitted_at = now
        camp.submitted_count = (camp.submitted_count or 0) + 1
    elif body.status == "reported":
        result.reported_at = now
        camp.reported_count = (camp.reported_count or 0) + 1
    elif body.status == "resisted":
        camp.resisted_count = (camp.resisted_count or 0) + 1
    db.commit()
    return {"message": "Result recorded"}

@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    db.query(CampaignResult).filter(CampaignResult.campaign_id == campaign_id).delete()
    db.query(Campaign).filter(Campaign.id == campaign_id).delete()
    db.commit()
    return {"message": "Deleted"}

def _camp_dict(c: Campaign):
    total = max(c.sent_count or 1, 1)
    return {
        "id": c.id, "name": c.name, "template": c.template,
        "difficulty": c.difficulty, "status": c.status,
        "target_dept": c.target_dept, "description": c.description,
        "start_date": c.start_date.isoformat() if c.start_date else None,
        "end_date": c.end_date.isoformat() if c.end_date else None,
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "metrics": {
            "sent":      c.sent_count or 0,
            "opened":    c.opened_count or 0,
            "clicked":   c.clicked_count or 0,
            "submitted": c.submitted_count or 0,
            "reported":  c.reported_count or 0,
            "resisted":  c.resisted_count or 0,
            "click_rate":   round((c.clicked_count or 0) / total * 100, 1),
            "submit_rate":  round((c.submitted_count or 0) / total * 100, 1),
            "report_rate":  round((c.reported_count or 0) / total * 100, 1),
            "resist_rate":  round((c.resisted_count or 0) / total * 100, 1),
        }
    }
