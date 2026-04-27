from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.services.auth import get_db, require_manager, require_admin
from app.models.user import User
from app.models.behavior_log import BehaviorLog
from app.models.campaign import Campaign, CampaignResult
from app.models.training import TrainingAssignment
from app.models.incident import Incident
from app.models.department import Department
from app.services.risk import get_risk_band
import csv, io

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("/overview")
def org_overview(
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    users = db.query(User).filter(User.is_active == True).all()
    logs  = db.query(BehaviorLog).all()
    camps = db.query(Campaign).all()
    incidents = db.query(Incident).all()
    assignments = db.query(TrainingAssignment).all()

    avg_risk = sum(u.risk_score for u in users) / max(len(users), 1)
    band = get_risk_band(int(avg_risk))

    dept_risks = {}
    for u in users:
        dept_risks.setdefault(u.department or "Unknown", []).append(u.risk_score)
    dept_summary = [
        {"dept": d, "avg_risk": round(sum(v)/len(v), 1),
         "band": get_risk_band(int(sum(v)/len(v)))["band"],
         "color": get_risk_band(int(sum(v)/len(v)))["color"],
         "count": len(v)}
        for d, v in sorted(dept_risks.items(), key=lambda x: sum(x[1])/len(x[1]), reverse=True)
    ]

    top_risky = sorted(users, key=lambda u: u.risk_score, reverse=True)[:5]

    return {
        "org": {
            "total_users":    len(users),
            "avg_risk":       round(avg_risk, 1),
            "risk_band":      band["band"],
            "risk_color":     band["color"],
            "total_events":   len(logs),
            "phishing_hits":  sum(1 for l in logs if l.prediction == 1),
            "cred_submits":   sum(1 for l in logs if l.event_type == "CREDENTIAL_SUBMIT"),
            "active_campaigns": sum(1 for c in camps if c.status == "active"),
            "open_incidents": sum(1 for i in incidents if i.status == "open"),
            "training_completion_rate": round(
                sum(1 for a in assignments if a.status == "completed") / max(len(assignments), 1) * 100, 1),
            "ext_active_users": sum(1 for u in users if u.ext_active),
        },
        "departments": dept_summary,
        "top_risky_users": [
            {"id": u.id, "name": u.name, "dept": u.department,
             "risk_score": u.risk_score, "band": get_risk_band(u.risk_score)["band"]}
            for u in top_risky
        ],
        "recent_campaigns": [
            {"id": c.id, "name": c.name, "status": c.status,
             "click_rate": round((c.clicked_count or 0) / max(c.sent_count or 1, 1) * 100, 1)}
            for c in sorted(camps, key=lambda x: x.created_at or datetime.min, reverse=True)[:5]
        ],
    }

@router.get("/export/users")
def export_users_csv(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    users = db.query(User).filter(User.is_active == True).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Name", "Email", "Role", "Department", "Risk Score", "Risk Band", "Repeat Offender", "Ext Active"])
    for u in users:
        band = get_risk_band(u.risk_score)["band"]
        writer.writerow([u.id, u.name, u.email, u.role, u.department, u.risk_score, band, u.repeat_offender, u.ext_active])
    output.seek(0)
    return StreamingResponse(iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=users_report.csv"})

@router.get("/export/campaigns")
def export_campaigns_csv(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    camps = db.query(Campaign).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Name", "Template", "Difficulty", "Status", "Sent", "Clicked", "Submitted", "Reported", "Click Rate%", "Submit Rate%"])
    for c in camps:
        total = max(c.sent_count or 1, 1)
        writer.writerow([c.id, c.name, c.template, c.difficulty, c.status,
            c.sent_count, c.clicked_count, c.submitted_count, c.reported_count,
            round((c.clicked_count or 0)/total*100, 1), round((c.submitted_count or 0)/total*100, 1)])
    output.seek(0)
    return StreamingResponse(iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=campaigns_report.csv"})

def dept_summary_sorted(dept_risks: dict):
    return sorted(dept_risks.items(), key=lambda x: sum(x[1])/len(x[1]), reverse=True)
