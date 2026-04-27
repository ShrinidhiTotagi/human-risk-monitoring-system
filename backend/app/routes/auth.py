from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.services.auth import verify_password, create_token, get_db, get_current_user
from app.models.user import User
from app.services.risk import get_risk_band

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account disabled")
    token = create_token(user.id, user.role)
    band = get_risk_band(user.risk_score)
    return {
        "token": token,
        "user": {
            "id": user.id, "email": user.email, "name": user.name,
            "role": user.role, "department": user.department,
            "risk_score": user.risk_score, "risk_band": band["band"],
        }
    }

@router.get("/me")
def me(current_user: User = Depends(get_current_user)):
    band = get_risk_band(current_user.risk_score)
    return {
        "id": current_user.id, "email": current_user.email,
        "name": current_user.name, "role": current_user.role,
        "department": current_user.department,
        "risk_score": current_user.risk_score,
        "risk_band": band["band"], "risk_color": band["color"],
    }
