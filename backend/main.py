from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time

from app.database import engine, Base
import app.models.user
import app.models.behavior_log

from app.routes.event import router as event_router

app = FastAPI()

# ✅ CORS (frontend + extension support)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ DB INIT
for i in range(5):
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database connected")
        break
    except Exception as e:
        print("Waiting for DB...", e)
        time.sleep(2)

# ✅ ROUTES
app.include_router(event_router)

@app.get("/")
def root():
    return {"message": "API running"}

# ✅ CREATE USER (FIXED — NO DUPLICATE ERROR)
@app.get("/create-user")
def create_user():
    from app.database import SessionLocal
    from app.models.user import User

    db = SessionLocal()

    try:
        # 🔥 UNIQUE EMAIL EVERY TIME
        email = f"user{int(time.time())}@test.com"

        user = User(email=email, risk_score=0)
        db.add(user)
        db.commit()
        db.refresh(user)

        return user

    except Exception as e:
        db.rollback()
        return {"error": str(e)}

    finally:
        db.close()