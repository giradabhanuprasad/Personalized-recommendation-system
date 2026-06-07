from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext
from collections import Counter
from dotenv import load_dotenv
import os

from database import get_db, engine
from models import Base, User, Vendor, Interaction
from schemas import UserRegister, UserLogin, Token, UserOut, InteractionCreate, ContextUpdate, AdminAnalyticsOut
from recommendation_engine import (
    get_personalized_feed, search_vendors, get_user_top_categories,
    CATEGORY_EMOJIS, get_time_context, score_vendor
)

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="NexReco API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

SECRET_KEY = os.getenv("SECRET_KEY", "nexreco_secret")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")

def create_token(data):
    to_encode = {**data, "exp": datetime.utcnow() + timedelta(minutes=1440)}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def vendor_to_dict(v, score=None, reason=None, dist=None):
    return {"id": v.id, "name": v.name, "category": v.category,
            "description": v.description, "rating": v.rating,
            "location": v.location, "is_delivery": v.is_delivery,
            "tags": v.tags, "image_emoji": v.image_emoji,
            "score": round(score * 100) if score is not None else None,
            "reason": reason, "distance_km": dist}

@app.post("/api/register", response_model=Token)
def register(data: UserRegister, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(name=data.name, email=data.email,
                password_hash=pwd_context.hash(data.password),
                location=data.location, lat=data.lat, lng=data.lng, role=data.role)
    db.add(user); db.commit(); db.refresh(user)
    return Token(access_token=create_token({"sub": str(user.id), "role": user.role}),
                 token_type="bearer", user=UserOut.model_validate(user))

@app.post("/api/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not pwd_context.verify(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return Token(access_token=create_token({"sub": str(user.id), "role": user.role}),
                 token_type="bearer", user=UserOut.model_validate(user))

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return current_user

@app.get("/api/feed/{user_id}")
def get_feed(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    vendors = db.query(Vendor).all()
    scored = get_personalized_feed(user, vendors, db)
    return {
        "user": {"id": user.id, "name": user.name, "location": user.location},
        "time_context": get_time_context(),
        "vendors": [vendor_to_dict(i["vendor"], i["score"], i["reason"], i["distance_km"]) for i in scored],
        "total": len(scored)
    }

@app.post("/api/interact")
def log_interaction(data: InteractionCreate, db: Session = Depends(get_db)):
    db.add(Interaction(user_id=data.user_id, vendor_id=data.vendor_id, action=data.action))
    db.commit()
    return {"status": "ok"}

@app.get("/api/search")
def search(q: str, user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    vendors = db.query(Vendor).all()
    results = search_vendors(q, user, vendors, db)
    if not results:
        all_scored = get_personalized_feed(user, vendors, db)[:8]
        return {"query": q, "total": 0,
                "message": f"No exact matches for '{q}'. Showing recommendations.",
                "vendors": [vendor_to_dict(i["vendor"], i["score"], "Recommended for you", i["distance_km"]) for i in all_scored]}
    return {"query": q, "total": len(results),
            "vendors": [vendor_to_dict(i["vendor"], i["score"], i["reason"], i["distance_km"]) for i in results]}

@app.get("/api/analytics/{user_id}")
def get_analytics(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    rows = (db.query(Interaction, Vendor).join(Vendor, Interaction.vendor_id == Vendor.id)
            .filter(Interaction.user_id == user_id).all())
    total = len(rows)
    purchases = sum(1 for i, v in rows if i.action == "purchase")
    explored = len(set(i.vendor_id for i, v in rows))
    cat_counter = Counter(v.category for i, v in rows)
    top_cats = [{"category": c, "count": n, "emoji": CATEGORY_EMOJIS.get(c, "🏪")}
                for c, n in cat_counter.most_common(5)]
    vendor_ids = list(set(i.vendor_id for i, v in rows))
    avg_score = 0.0
    accuracy = 0.0
    if vendor_ids:
        vs = db.query(Vendor).filter(Vendor.id.in_(vendor_ids)).all()
        scores = [score_vendor(user, v, db)[0] for v in vs]
        avg_score = round(sum(scores) / len(scores) * 100, 1) if scores else 0
        purch_ids = {i.vendor_id for i, v in rows if i.action == "purchase"}
        purch_vs = [v for v in vs if v.id in purch_ids]
        if purch_vs:
            high = sum(1 for v in purch_vs if score_vendor(user, v, db)[0] > 0.5)
            accuracy = round(high / len(purch_vs) * 100, 1)
    return {"total_interactions": total, "total_purchases": purchases,
            "vendors_explored": explored, "avg_recommendation_score": avg_score,
            "recommendation_accuracy": accuracy, "top_categories": top_cats,
            "category_data": [{"name": c, "value": n, "emoji": CATEGORY_EMOJIS.get(c, "🏪")}
                              for c, n in cat_counter.most_common()]}

@app.post("/api/context")
def update_context(data: ContextUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == data.user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.lat, user.lng, user.location = data.lat, data.lng, data.location
    db.commit()
    return {"status": "ok"}

@app.get("/")
def read_root():
    return {"message": "Welcome to NexReco API. Visit /docs for API documentation."}

@app.get("/api/health")
def health():
    return {"status": "NexReco API running 🚀"}

@app.get("/api/admin/users")
def get_admin_users(db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    users = db.query(User).all()
    return {"users": [UserOut.model_validate(u) for u in users]}

@app.get("/api/admin/analytics", response_model=AdminAnalyticsOut)
def get_admin_analytics(db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    total_users = db.query(User).count()
    total_vendors = db.query(Vendor).count()
    total_interactions = db.query(Interaction).count()
    roles = db.query(User.role).all()
    active_roles = dict(Counter(r[0] for r in roles if r[0]))
    purchases = db.query(Interaction).filter(Interaction.action == "purchase").all()
    accuracy = 0.0
    if purchases:
        high = 0
        for p in purchases:
            u = db.query(User).filter(User.id == p.user_id).first()
            v = db.query(Vendor).filter(Vendor.id == p.vendor_id).first()
            if u and v:
                score, _, _ = score_vendor(u, v, db)
                if score > 0.5: high += 1
        accuracy = round(high / len(purchases) * 100, 1)
    return AdminAnalyticsOut(
        total_users=total_users,
        total_vendors=total_vendors,
        total_interactions=total_interactions,
        active_roles=active_roles,
        recommendation_accuracy=accuracy
    )
