# NexReco — Personalized Recommendation System
### Team NexReco | Paranode Hackathon

---

## 🚀 Quick Start (12-Hour Hackathon Setup)

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15 (or Docker)

---

## Step 1: Start PostgreSQL

### Option A — Docker (Recommended, fastest)
```bash
docker-compose up postgres -d
```

### Option B — Local PostgreSQL
```sql
CREATE USER nexreco WITH PASSWORD 'nexreco123';
CREATE DATABASE nexreco_db OWNER nexreco;
```

---

## Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database (RUN THIS FIRST!)
python seed_data.py

# Start the API server
uvicorn main:app --reload --port 8000
```

✅ API running at: http://localhost:8000
✅ Swagger docs at: http://localhost:8000/docs

---

## Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

✅ App running at: http://localhost:3000

---

## 🎯 Demo Accounts (Pre-seeded)

| Email | Password | Persona |
|-------|----------|---------|
| new@demo.com | demo123 | New User — no history, generic feed |
| bhanu@demo.com | demo123 | Grocery Shopper — prefers grocery/dairy |
| priya@demo.com | demo123 | Food Lover — prefers restaurants/bakery |

**Demo flow for judges:**
1. Login as `new@demo.com` → Show generic feed
2. Login as `bhanu@demo.com` → Show grocery-heavy feed
3. Login as `priya@demo.com` → Show restaurant-heavy feed
4. On any account: Order from vendors → Feed updates live
5. Search `"fresh vegetables"` → Show personalized ranking
6. Open Dashboard → Show analytics & scoring model

---

## 📁 Project Structure

```
nexreco/
├── backend/
│   ├── main.py                 # All API endpoints
│   ├── database.py             # DB connection
│   ├── models.py               # SQLAlchemy models
│   ├── schemas.py              # Pydantic schemas
│   ├── recommendation_engine.py # Core ML scoring logic
│   ├── seed_data.py            # Demo data loader
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Routes
│   │   ├── index.css           # Global styles
│   │   ├── api/
│   │   │   └── client.js       # API calls + auth
│   │   ├── pages/
│   │   │   ├── Login.jsx       # Demo login + manual login
│   │   │   ├── Feed.jsx        # Personalized vendor feed
│   │   │   ├── Search.jsx      # Smart personalized search
│   │   │   └── Dashboard.jsx   # Analytics + charts
│   │   └── components/
│   │       ├── Navbar.jsx
│   │       ├── VendorCard.jsx  # Vendor with score + reason
│   │       └── ScoreBar.jsx    # Animated score bar
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── docker-compose.yml
```

---

## 🧠 Recommendation Engine

### Scoring Weights
| Signal | Weight | Description |
|--------|--------|-------------|
| Category History | 30% | Based on user's past purchases |
| Location Proximity | 25% | Distance from user |
| Time Context | 20% | Morning/lunch/dinner preferences |
| Vendor Rating | 15% | Star rating on platform |
| Collaborative | 10% | Popular with similar users |

### Key Endpoints
```
GET  /api/feed/{user_id}     → Personalized vendor feed
POST /api/interact            → Log user action (updates profile)
GET  /api/search?q=&user_id= → Personalized search
GET  /api/analytics/{user_id}→ User behavior analytics
POST /api/context             → Update user location
POST /api/login               → Authenticate user
```

---

## 🔧 Common Issues

**Backend won't start:**
```bash
# Make sure PostgreSQL is running first
# Check .env DATABASE_URL matches your setup
```

**CORS error in browser:**
```bash
# Backend already has CORS enabled for all origins
# Make sure backend is on port 8000
```

**Seed data fails:**
```bash
# Make sure DB is running and created
# Run: python seed_data.py  (not uvicorn first)
```

**npm install fails:**
```bash
node --version  # Must be 18+
npm install --legacy-peer-deps
```

---

## 🎤 Pitch (2 minutes)

> "Most hyperlocal platforms show everyone the same vendor list.
> NexReco changes that.
>
> Our engine scores every vendor using 5 signals:
> your purchase history, location, time of day, vendor rating,
> and what similar users prefer.
>
> The result: every user sees a completely different,
> personalized feed — and every recommendation shows you WHY
> it was suggested.
>
> Watch this: [demo with 3 users]
>
> This isn't filtering. This is AI that learns you.
> That's NexReco."

---

## 👥 Team NexReco
- Girada Bhanuprasad
- Javvaji Moni Charan Reddy
- Karraula Prasad

**Institution:** Dhanalakshmi Srinivasan University, Trichy
**Batch:** 2023–2027 | AI & ML Engineering
