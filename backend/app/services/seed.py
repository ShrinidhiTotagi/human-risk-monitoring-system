from datetime import datetime, timedelta
import random
import json
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.department import Department
from app.models.campaign import Campaign, CampaignResult
from app.models.training import TrainingModule, TrainingAssignment
from app.models.incident import Incident
from app.models.behavior_log import BehaviorLog
from app.services.auth import hash_password

DEPARTMENTS = ["Finance", "HR", "IT", "Sales", "Leadership"]

DEMO_USERS = [
    # Admins
    {"email": "admin@humanrisk.io",    "name": "Alex Admin",      "role": "admin",    "dept": "IT",         "password": "admin123",    "risk": 12},
    # Managers
    {"email": "manager@humanrisk.io",  "name": "Morgan Manager",  "role": "manager",  "dept": "Finance",    "password": "manager123",  "risk": 28},
    {"email": "it.lead@humanrisk.io",  "name": "Sam IT Lead",     "role": "manager",  "dept": "IT",         "password": "manager123",  "risk": 15},
    # Employees — various risk levels
    {"email": "alice@humanrisk.io",    "name": "Alice Chen",      "role": "employee", "dept": "Finance",    "password": "demo123",     "risk": 72},
    {"email": "bob@humanrisk.io",      "name": "Bob Martinez",    "role": "employee", "dept": "HR",         "password": "demo123",     "risk": 45},
    {"email": "carol@humanrisk.io",    "name": "Carol Singh",     "role": "employee", "dept": "Sales",      "password": "demo123",     "risk": 88},
    {"email": "dave@humanrisk.io",     "name": "Dave Wilson",     "role": "employee", "dept": "IT",         "password": "demo123",     "risk": 18},
    {"email": "eve@humanrisk.io",      "name": "Eve Thompson",    "role": "employee", "dept": "Leadership", "password": "demo123",     "risk": 55},
    {"email": "frank@humanrisk.io",    "name": "Frank Lee",       "role": "employee", "dept": "Finance",    "password": "demo123",     "risk": 91},
    {"email": "grace@humanrisk.io",    "name": "Grace Kim",       "role": "employee", "dept": "HR",         "password": "demo123",     "risk": 33},
]

TRAINING_MODULES = [
    {"title": "Phishing Awareness 101",       "category": "phishing",  "duration_min": 8,  "difficulty": "beginner",
     "description": "Learn to identify phishing emails, fake domains, and social engineering tactics."},
    {"title": "Suspicious Link Detection",    "category": "links",     "duration_min": 6,  "difficulty": "beginner",
     "description": "How to inspect URLs, hover-check links, and avoid malicious redirects."},
    {"title": "Password Hygiene Best Practices","category": "password","duration_min": 7,  "difficulty": "beginner",
     "description": "Creating strong passwords, using password managers, and avoiding reuse."},
    {"title": "MFA & Two-Factor Authentication","category": "mfa",     "duration_min": 5,  "difficulty": "beginner",
     "description": "Why MFA matters and how to set it up on your accounts."},
    {"title": "Safe Browsing Habits",         "category": "browser",   "duration_min": 6,  "difficulty": "intermediate",
     "description": "Recognizing HTTPS, avoiding risky downloads, and browser security settings."},
    {"title": "Advanced Spear Phishing",      "category": "phishing",  "duration_min": 10, "difficulty": "advanced",
     "description": "Targeted attacks, pretexting, and how attackers research victims."},
    {"title": "Social Engineering Defense",   "category": "phishing",  "duration_min": 9,  "difficulty": "intermediate",
     "description": "Recognizing manipulation tactics used in phone, email, and in-person attacks."},
]

CAMPAIGN_TEMPLATES = [
    {"name": "Q1 Finance Phishing Test",    "template": "paypal",    "dept": "Finance",    "difficulty": "medium"},
    {"name": "HR Credential Harvest Sim",   "template": "microsoft", "dept": "HR",         "difficulty": "hard"},
    {"name": "All-Staff Awareness Check",   "template": "amazon",    "dept": None,         "difficulty": "easy"},
    {"name": "IT Department Spear Phish",   "template": "it",        "dept": "IT",         "difficulty": "hard"},
    {"name": "Executive OTP Theft Test",    "template": "bank",      "dept": "Leadership", "difficulty": "hard"},
]

SAMPLE_URLS = [
    "https://google.com", "https://github.com", "https://stackoverflow.com",
    "https://linkedin.com", "https://slack.com", "https://notion.so",
    "https://docs.google.com", "https://mail.google.com",
    "http://paypa1-secure-verify.com/account/confirm",
    "http://micros0ft-365-login.com/renew",
    "http://amaz0n-order-verify.com/cancel",
]

SAMPLE_EVENTS = [
    ("PAGE_VISIT", 0), ("TRACKER_DETECTED", 5), ("LINK_CLICK", 0),
    ("CREDENTIAL_SUBMIT", 50), ("SUSPICIOUS_NETWORK", 15), ("DOWNLOAD_ATTEMPT", 10),
    ("LOGIN_FLOW_DETECTED", 12), ("PASSWORD_FIELD_FOCUS", 3),
]

def seed_all(db: Session):
    if db.query(Department).count() > 0:
        print("✅ Seed data already present, skipping")
        return

    print("🌱 Seeding demo data...")

    # Departments
    dept_map = {}
    for dname in DEPARTMENTS:
        d = Department(name=dname, risk_score=random.uniform(20, 75), member_count=0)
        db.add(d)
        db.flush()
        dept_map[dname] = d.id

    # Training modules
    module_map = {}
    for m in TRAINING_MODULES:
        mod = TrainingModule(**m)
        db.add(mod)
        db.flush()
        module_map[m["category"]] = mod.id

    # Users
    user_objs = []
    for u in DEMO_USERS:
        existing = db.query(User).filter(User.email == u["email"]).first()
        if existing:
            user_objs.append(existing)
            continue
        user = User(
            email=u["email"], name=u["name"], role=u["role"],
            department=u["dept"], department_id=dept_map.get(u["dept"]),
            hashed_password=hash_password(u["password"]),
            risk_score=u["risk"], is_active=True, is_demo=True,
            repeat_offender=u["risk"] > 70,
            ext_active=random.choice([True, True, False]),
            ext_version="4.0",
            ext_last_seen=datetime.utcnow() - timedelta(minutes=random.randint(1, 120)),
            created_at=datetime.utcnow() - timedelta(days=random.randint(30, 180)),
        )
        db.add(user)
        db.flush()
        user_objs.append(user)

    # Update department member counts
    for dname, did in dept_map.items():
        count = sum(1 for u in user_objs if u.department == dname)
        db.query(Department).filter(Department.id == did).update({"member_count": count})

    # Behavior logs (realistic history per user)
    now = datetime.utcnow()
    for user in user_objs:
        num_events = random.randint(8, 25)
        for i in range(num_events):
            event_type, base_risk = random.choice(SAMPLE_EVENTS)
            url = random.choice(SAMPLE_URLS)
            ts = now - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23))
            log = BehaviorLog(
                user_id=user.id, event_type=event_type, url=url,
                prediction=1 if "paypa1" in url or "micros0ft" in url else 0,
                risk_added=base_risk + random.randint(0, 5),
                timestamp=ts,
            )
            log.set_details({"page_title": "Demo Page", "confidence": "high",
                             "tracker_count": random.randint(0, 3)})
            db.add(log)

    # Campaigns
    campaign_objs = []
    for i, ct in enumerate(CAMPAIGN_TEMPLATES):
        days_ago = random.randint(5, 60)
        camp = Campaign(
            name=ct["name"], template=ct["template"], difficulty=ct["difficulty"],
            target_dept=ct["dept"], status=random.choice(["active", "completed", "completed"]),
            created_by=user_objs[0].id,
            start_date=now - timedelta(days=days_ago),
            end_date=now - timedelta(days=max(0, days_ago - 14)),
            sent_count=random.randint(5, 20),
            clicked_count=random.randint(2, 8),
            submitted_count=random.randint(1, 4),
            reported_count=random.randint(0, 3),
            resisted_count=random.randint(1, 5),
            description=f"Automated phishing simulation targeting {ct['dept'] or 'all departments'}.",
        )
        camp.opened_count = camp.clicked_count + random.randint(1, 3)
        db.add(camp)
        db.flush()
        campaign_objs.append(camp)

        # Campaign results per user
        target_users = [u for u in user_objs if ct["dept"] is None or u.department == ct["dept"]]
        for u in target_users[:8]:
            outcome = random.choice(["sent", "clicked", "submitted", "resisted", "reported"])
            cr = CampaignResult(
                campaign_id=camp.id, user_id=u.id, status=outcome,
                clicked_at=now - timedelta(days=days_ago - 1) if outcome in ("clicked", "submitted") else None,
                submitted_at=now - timedelta(days=days_ago - 1) if outcome == "submitted" else None,
                reported_at=now - timedelta(days=days_ago - 1) if outcome == "reported" else None,
                time_to_click_seconds=random.randint(30, 300) if outcome in ("clicked", "submitted") else None,
            )
            db.add(cr)

    # Training assignments
    for user in user_objs:
        if user.role == "admin":
            continue
        modules_to_assign = random.sample(list(module_map.values()), k=random.randint(1, 3))
        for mid in modules_to_assign:
            status = random.choice(["assigned", "in_progress", "completed", "completed", "overdue"])
            ta = TrainingAssignment(
                user_id=user.id, module_id=mid, status=status,
                assigned_at=now - timedelta(days=random.randint(5, 30)),
                due_date=now + timedelta(days=random.randint(-5, 14)),
                completed_at=now - timedelta(days=random.randint(1, 10)) if status == "completed" else None,
                trigger=random.choice(["campaign_fail", "high_risk", "scheduled"]),
                score=random.randint(60, 100) if status == "completed" else None,
            )
            db.add(ta)

    # Incidents
    high_risk_users = [u for u in user_objs if u.risk_score > 50]
    for user in high_risk_users[:4]:
        inc = Incident(
            user_id=user.id,
            title=f"Suspicious login behavior — {user.name}",
            severity=random.choice(["high", "critical"]),
            status=random.choice(["open", "reviewing", "resolved"]),
            analyst_note="User clicked phishing link and submitted credentials during simulation. Remediation assigned.",
            created_at=now - timedelta(days=random.randint(1, 14)),
        )
        db.add(inc)

    db.commit()
    print("✅ Demo seed complete — 10 users, 5 campaigns, 7 training modules, incidents seeded")
