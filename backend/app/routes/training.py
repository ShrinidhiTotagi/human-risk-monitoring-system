from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timedelta
from app.services.auth import get_db, get_current_user, require_manager, require_admin
from app.models.user import User
from app.models.training import TrainingModule, TrainingAssignment

router = APIRouter(prefix="/api/training", tags=["training"])

@router.get("/modules")
def list_modules(db: Session = Depends(get_db)):
    return [_mod_dict(m) for m in db.query(TrainingModule).all()]

@router.get("/my")
def my_training(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignments = db.query(TrainingAssignment)\
        .filter(TrainingAssignment.user_id == current_user.id)\
        .order_by(TrainingAssignment.assigned_at.desc()).all()
    modules = {m.id: m for m in db.query(TrainingModule).all()}
    return [_assignment_dict(a, modules.get(a.module_id)) for a in assignments]

@router.get("/overview")
def training_overview(
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    assignments = db.query(TrainingAssignment).all()
    modules = {m.id: m for m in db.query(TrainingModule).all()}
    users = {u.id: u for u in db.query(User).all()}
    return [
        {**_assignment_dict(a, modules.get(a.module_id)),
         "user_name": users.get(a.user_id, User()).name or "Unknown",
         "user_dept": users.get(a.user_id, User()).department or ""}
        for a in assignments
    ]

@router.post("/assign")
def assign_training(
    user_id: int,
    module_id: int,
    trigger: str = "manual",
    current_user: User = Depends(require_manager),
    db: Session = Depends(get_db)
):
    existing = db.query(TrainingAssignment).filter(
        TrainingAssignment.user_id == user_id,
        TrainingAssignment.module_id == module_id,
        TrainingAssignment.status.in_(["assigned", "in_progress"])
    ).first()
    if existing:
        return {"message": "Already assigned"}
    ta = TrainingAssignment(
        user_id=user_id, module_id=module_id, trigger=trigger,
        due_date=datetime.utcnow() + timedelta(days=7),
    )
    db.add(ta)
    db.commit()
    return {"message": "Assigned"}

@router.post("/{assignment_id}/complete")
def complete_training(
    assignment_id: int,
    score: int = 85,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ta = db.query(TrainingAssignment).filter(TrainingAssignment.id == assignment_id).first()
    if not ta:
        raise HTTPException(status_code=404, detail="Not found")
    if ta.user_id != current_user.id and current_user.role not in ("admin", "manager"):
        raise HTTPException(status_code=403, detail="Access denied")
    ta.status = "completed"
    ta.completed_at = datetime.utcnow()
    ta.score = score
    db.commit()
    return {"message": "Completed", "score": score}

def _mod_dict(m: TrainingModule):
    return {
        "id": m.id, "title": m.title, "category": m.category,
        "description": m.description, "duration_min": m.duration_min,
        "difficulty": m.difficulty,
    }

def _assignment_dict(a: TrainingAssignment, module: Optional[TrainingModule]):
    return {
        "id": a.id, "user_id": a.user_id, "module_id": a.module_id,
        "status": a.status, "trigger": a.trigger, "score": a.score,
        "assigned_at": a.assigned_at.isoformat() if a.assigned_at else None,
        "due_date": a.due_date.isoformat() if a.due_date else None,
        "completed_at": a.completed_at.isoformat() if a.completed_at else None,
        "module": _mod_dict(module) if module else None,
        "overdue": bool(a.due_date and a.due_date < datetime.utcnow() and a.status not in ("completed",)),
    }
