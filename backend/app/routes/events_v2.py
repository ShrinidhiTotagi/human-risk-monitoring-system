from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json

from app.database import SessionLocal
from app.models.user import User
from app.models.behavior_log import BehaviorLog
from app.models.extension_health import ExtensionHealth
from app.models.consent_record import ConsentRecord
from app.ml.ml_service import predict_url
from threat_intelligence import check_domain, get_domain_reputation

router = APIRouter(prefix="/api/events")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class EventPayload(BaseModel):
    user_id: int
    event_type: str
    url: str
    domain: Optional[str] = None
    title: Optional[str] = None
    confidence: float = 1.0
    reasons: List[str] = []
    suspicious_indicators: List[str] = []
    suspicious_reasons: List[str] = []
    suspicious_count: int = 0
    has_login_context: bool = False
    password_field_count: int = 0
    is_external_action: bool = False
    form_action_domain: Optional[str] = None
    link_url: Optional[str] = None
    link_domain: Optional[str] = None
    download_url: Optional[str] = None
    file_name: Optional[str] = None
    submit_method: Optional[str] = None
    dynamic: bool = False
    user_reported: bool = False
    tab_id: Optional[int] = None
    tab_url: Optional[str] = None
    tab_title: Optional[str] = None
    window_id: Optional[int] = None
    incognito: bool = False
    extension_version: Optional[str] = None
    timestamp: int

class HeartbeatPayload(BaseModel):
    user_id: int
    extension_version: str
    timestamp: int
    queue_size: int = 0

class ConsentPayload(BaseModel):
    user_id: int
    consent_given: bool
    timestamp: int

RISK_SCORING = {
    'CREDENTIAL_SUBMIT_INTENT': 50,
    'PASSWORD_INTERACTION': 15,
    'PASSWORD_FIELD_FOCUS': 10,
    'LOGIN_FLOW_DETECTED': 8,
    'SUSPICIOUS_PAGE_SIGNAL': 20,
    'DOWNLOAD_ATTEMPT': 12,
    'PHISH_REPORTED': 0,
    'LINK_CLICK': 2,
    'PAGE_VISIT': 1,
    'PASSWORD_FIELD_PRESENT': 5,
    'CONSENT_GIVEN': 0,
    'CONSENT_REVOKED': 0
}

def calculate_risk_score(event_type: str, payload: EventPayload, threat_result: dict, ml_prediction: int) -> tuple:
    base_risk = RISK_SCORING.get(event_type, 0)
    risk_reasons = []
    
    # ML phishing prediction
    if ml_prediction == 1:
        base_risk += 30
        risk_reasons.append('ML model detected phishing URL')
    
    # Threat intelligence
    if threat_result.get('is_malicious'):
        base_risk += 40
        sources = ', '.join(threat_result.get('sources', []))
        risk_reasons.append(f'Flagged by threat intelligence: {sources}')
    
    # Suspicious page indicators
    if payload.suspicious_count >= 3:
        base_risk += payload.suspicious_count * 5
        risk_reasons.append(f'{payload.suspicious_count} suspicious page indicators detected')
    
    # Login context on suspicious page
    if payload.has_login_context and (threat_result.get('is_malicious') or payload.suspicious_count >= 2):
        base_risk += 25
        risk_reasons.append('Login form detected on suspicious page')
    
    # External form action
    if payload.is_external_action:
        base_risk += 15
        risk_reasons.append(f'Form submits to external domain: {payload.form_action_domain}')
    
    # Confidence adjustment
    if payload.confidence < 0.8:
        base_risk = int(base_risk * payload.confidence)
        risk_reasons.append(f'Risk adjusted by confidence: {payload.confidence}')
    
    # Cap at 100
    final_risk = min(base_risk, 100)
    
    return final_risk, risk_reasons

@router.post('/ingest')
def ingest_event(payload: EventPayload, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    # Check consent — allow if no record exists (first-time / demo users)
    latest_consent = db.query(ConsentRecord).filter(
        ConsentRecord.user_id == payload.user_id
    ).order_by(ConsentRecord.created_at.desc()).first()
    
    if latest_consent and not latest_consent.consent_given:
        return {'status': 'blocked', 'reason': 'Consent revoked'}
    
    # Threat intelligence check
    threat_result = {}
    ml_prediction = 0
    
    if payload.domain:
        try:
            threat_result = check_domain(payload.domain)
        except Exception as e:
            print(f'Threat intel error: {e}')
    
    # ML prediction
    if payload.url:
        try:
            ml_prediction = predict_url(payload.url)
        except Exception as e:
            print(f'ML prediction error: {e}')
    
    # Calculate risk
    risk_added, risk_reasons = calculate_risk_score(
        payload.event_type,
        payload,
        threat_result,
        ml_prediction
    )
    
    # Combine all reasons
    all_reasons = payload.reasons + risk_reasons
    
    details_dict = {
        'title': payload.title,
        'suspicious_indicators': payload.suspicious_indicators,
        'suspicious_reasons': payload.suspicious_reasons,
        'suspicious_count': payload.suspicious_count,
        'has_login_context': payload.has_login_context,
        'password_field_count': payload.password_field_count,
        'is_external_action': payload.is_external_action,
        'form_action_domain': payload.form_action_domain,
        'link_url': payload.link_url,
        'link_domain': payload.link_domain,
        'download_url': payload.download_url,
        'file_name': payload.file_name,
        'submit_method': payload.submit_method,
        'dynamic': payload.dynamic,
        'user_reported': payload.user_reported,
        'tab_id': payload.tab_id,
        'window_id': payload.window_id,
        'incognito': payload.incognito,
        'threat_intel': threat_result
    }
    # Create behavior log
    log = BehaviorLog(
        user_id=payload.user_id,
        event_type=payload.event_type,
        url=payload.url,
        domain=payload.domain,
        prediction=ml_prediction,
        risk_added=risk_added,
        confidence=payload.confidence,
        tab_id=payload.tab_id,
        extension_version=payload.extension_version,
        timestamp=datetime.fromtimestamp(payload.timestamp / 1000)
    )
    log.set_reasons(all_reasons)
    log.set_details(details_dict)
    
    db.add(log)
    
    # Update user risk score
    user.risk_score = min(user.risk_score + risk_added, 100)
    user.last_seen = datetime.utcnow()
    
    db.commit()
    
    return {
        'status': 'logged',
        'event_id': log.id,
        'risk_added': risk_added,
        'total_risk': user.risk_score,
        'ml_prediction': ml_prediction,
        'threat_detected': threat_result.get('is_malicious', False),
        'reasons': all_reasons
    }

@router.post('/heartbeat')
def heartbeat(payload: HeartbeatPayload, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    # Update or create extension health record
    health = db.query(ExtensionHealth).filter(
        ExtensionHealth.user_id == payload.user_id
    ).first()
    
    if not health:
        health = ExtensionHealth(user_id=payload.user_id)
        db.add(health)
    
    health.extension_version = payload.extension_version
    health.last_heartbeat = datetime.utcnow()
    health.is_online = True
    health.queue_size = payload.queue_size
    health.updated_at = datetime.utcnow()
    
    user.last_seen = datetime.utcnow()
    
    db.commit()
    
    return {
        'status': 'ok',
        'user_id': user.id,
        'server_time': datetime.utcnow().isoformat()
    }

@router.post('/consent')
def record_consent(payload: ConsentPayload, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    consent = ConsentRecord(
        user_id=payload.user_id,
        consent_given=payload.consent_given,
        consent_timestamp=datetime.fromtimestamp(payload.timestamp / 1000) if payload.consent_given else None,
        revoked_timestamp=datetime.fromtimestamp(payload.timestamp / 1000) if not payload.consent_given else None,
        ip_address=request.client.host,
        user_agent=request.headers.get('user-agent')
    )
    
    db.add(consent)
    db.commit()
    
    return {
        'status': 'recorded',
        'consent_given': payload.consent_given,
        'timestamp': datetime.utcnow().isoformat()
    }

@router.get('/health/{user_id}')
def get_extension_health(user_id: int, db: Session = Depends(get_db)):
    health = db.query(ExtensionHealth).filter(
        ExtensionHealth.user_id == user_id
    ).first()
    
    if not health:
        return {
            'user_id': user_id,
            'is_online': False,
            'last_heartbeat': None,
            'extension_version': None
        }
    
    # Check if heartbeat is recent (within 2 minutes)
    is_online = (datetime.utcnow() - health.last_heartbeat).seconds < 120
    
    return {
        'user_id': user_id,
        'is_online': is_online,
        'last_heartbeat': health.last_heartbeat.isoformat(),
        'extension_version': health.extension_version,
        'queue_size': health.queue_size
    }
