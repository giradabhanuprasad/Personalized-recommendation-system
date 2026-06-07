from datetime import datetime
from haversine import haversine, Unit
from sqlalchemy.orm import Session
from collections import Counter
from models import Interaction, Vendor, User
from typing import List, Tuple

CATEGORY_EMOJIS = {
    "grocery": "🛒", "restaurant": "🍽️", "pharmacy": "💊",
    "dairy": "🥛", "bakery": "🥐", "electronics": "📱",
    "vegetables": "🥦", "fruits": "🍎", "default": "🏪"
}

def get_time_context():
    hour = datetime.now().hour
    if 5 <= hour < 11: return "morning"
    elif 11 <= hour < 15: return "lunch"
    elif 15 <= hour < 18: return "evening"
    elif 18 <= hour < 22: return "dinner"
    else: return "night"

def get_time_preferred_categories(ctx):
    prefs = {
        "morning": ["grocery","dairy","bakery","vegetables"],
        "lunch":   ["restaurant","grocery"],
        "evening": ["grocery","fruits","bakery"],
        "dinner":  ["restaurant","grocery"],
        "night":   ["pharmacy","grocery"]
    }
    return prefs.get(ctx, [])

def get_user_top_categories(user_id, db):
    rows = (db.query(Interaction, Vendor)
            .join(Vendor, Interaction.vendor_id == Vendor.id)
            .filter(Interaction.user_id == user_id).all())
    weights = {"purchase": 3, "like": 2, "click": 1.5, "view": 1}
    scores = Counter()
    for i, v in rows:
        scores[v.category] += weights.get(i.action, 1)
    return scores

def get_similar_users(user_id, db):
    vendor_ids = set(r[0] for r in db.query(Interaction.vendor_id)
                     .filter(Interaction.user_id == user_id,
                             Interaction.action == "purchase").all())
    if not vendor_ids: return []
    similar = (db.query(Interaction.user_id)
               .filter(Interaction.vendor_id.in_(vendor_ids),
                       Interaction.user_id != user_id,
                       Interaction.action == "purchase")
               .distinct().limit(10).all())
    return [r[0] for r in similar]

def vendor_popular_among(vendor_id, user_ids, db):
    if not user_ids: return False
    count = (db.query(Interaction)
             .filter(Interaction.vendor_id == vendor_id,
                     Interaction.user_id.in_(user_ids),
                     Interaction.action.in_(["purchase","like"])).count())
    return count >= 2

def calculate_distance(user, vendor):
    try:
        return round(haversine((user.lat, user.lng), (vendor.lat, vendor.lng), unit=Unit.KILOMETERS), 2)
    except:
        return 5.0

def score_vendor(user, vendor, db):
    score = 0.0
    reasons = []

    # 1. Category preference (30%)
    user_cats = get_user_top_categories(user.id, db)
    if user_cats and vendor.category in user_cats:
        max_c = max(user_cats.values())
        score += (user_cats[vendor.category] / max_c) * 0.30
        reasons.append(f"Matches your {vendor.category} preference")

    # 2. Location proximity (25%)
    dist = calculate_distance(user, vendor)
    if dist < 1:
        score += 0.25; reasons.append(f"Very close ({dist}km)")
    elif dist < 2:
        score += 0.18; reasons.append(f"Nearby ({dist}km away)")
    elif dist < 4:
        score += 0.10; reasons.append(f"{dist}km away")
    elif dist < 6:
        score += 0.05

    # 3. Time context (20%)
    ctx = get_time_context()
    if vendor.category in get_time_preferred_categories(ctx):
        score += 0.20; reasons.append(f"Popular for {ctx}")

    # 4. Vendor rating (15%)
    score += (vendor.rating / 5.0) * 0.15
    if vendor.rating >= 4.5:
        reasons.append(f"Highly rated ({vendor.rating}⭐)")

    # 5. Collaborative (10%)
    similar = get_similar_users(user.id, db)
    if vendor_popular_among(vendor.id, similar, db):
        score += 0.10; reasons.append("Popular with similar users")

    reason = reasons[0] if reasons else "Recommended for you"
    if len(reasons) > 1:
        reason = f"{reasons[0]} · {reasons[1]}"

    return round(min(score, 1.0), 3), reason, dist

def get_personalized_feed(user, vendors, db):
    scored = []
    for v in vendors:
        s, r, d = score_vendor(user, v, db)
        scored.append({"vendor": v, "score": s, "reason": r, "distance_km": d})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored

def search_vendors(query, user, vendors, db):
    q = query.lower()
    matched = []
    for v in vendors:
        tags = v.tags or ""
        searchable = f"{v.name} {v.category} {v.description or ''} {tags}".lower()
        if q in searchable:
            s, r, d = score_vendor(user, v, db)
            s = min(s + 0.05, 1.0)
            matched.append({"vendor": v, "score": s,
                             "reason": f"Matches '{query}' · {r}", "distance_km": d})
    matched.sort(key=lambda x: x["score"], reverse=True)
    return matched
