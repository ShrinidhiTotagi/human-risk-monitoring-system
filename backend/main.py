from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time
from sqlalchemy import text

from app.database import engine, Base, SessionLocal

# Import all models so Base knows about them
import app.models.user
import app.models.behavior_log
import app.models.department
import app.models.campaign
import app.models.training
import app.models.incident
import app.models.audit_log
import app.models.extension_health
import app.models.consent_record

# Import routers
from app.routes.event    import router as event_router
from app.routes.events_v2 import router as events_v2_router
from app.routes.auth     import router as auth_router
from app.routes.users    import router as users_router
from app.routes.campaigns import router as campaigns_router
from app.routes.training  import router as training_router
from app.routes.incidents import router as incidents_router
from app.routes.reports   import router as reports_router

app = FastAPI(title="Human Risk Monitoring System", version="4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Database setup with migrations ───────────────────────────────────────────
def _safe_add_column(conn, sql):
    """Silently ignore errors when column already exists (SQLite compatibility)."""
    try:
        conn.execute(text(sql))
    except Exception:
        pass

for i in range(5):
    try:
        Base.metadata.create_all(bind=engine)
        with engine.connect() as conn:
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN details TEXT")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN name VARCHAR")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN role VARCHAR DEFAULT 'employee'")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN department VARCHAR")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN hashed_password VARCHAR")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT 1")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN is_demo BOOLEAN DEFAULT 0")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN repeat_offender BOOLEAN DEFAULT 0")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN created_at TIMESTAMP")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN last_seen TIMESTAMP")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN ext_last_seen TIMESTAMP")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN ext_version VARCHAR")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN ext_active BOOLEAN DEFAULT 0")
            _safe_add_column(conn, "ALTER TABLE users ADD COLUMN department_id INTEGER")
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN domain VARCHAR")
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN confidence FLOAT DEFAULT 1.0")
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN reasons TEXT")
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN tab_id INTEGER")
            _safe_add_column(conn, "ALTER TABLE behavior_logs ADD COLUMN extension_version VARCHAR")
            conn.commit()
        print("✅ Database ready")
        break
    except Exception as e:
        print("Waiting for DB...", e)
        time.sleep(2)

# ── Seed demo data ────────────────────────────────────────────────────────────
def run_seed():
    db = SessionLocal()
    try:
        from app.services.seed import seed_all
        seed_all(db)
    except Exception as e:
        print("Seed error:", e)
        import traceback; traceback.print_exc()
    finally:
        db.close()

run_seed()

# ── Register routers ──────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(event_router)
app.include_router(events_v2_router)
app.include_router(users_router)
app.include_router(campaigns_router)
app.include_router(training_router)
app.include_router(incidents_router)
app.include_router(reports_router)

@app.get("/")
def root():
    return {"message": "Human Risk Monitoring System API v4.0", "status": "running"}
