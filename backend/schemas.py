from pydantic import BaseModel
from typing import Optional, List


class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    location: Optional[str] = "Salem, Tamil Nadu"
    lat: Optional[float] = 11.6643
    lng: Optional[float] = 78.1460
    role: Optional[str] = "customer"

class UserLogin(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    location: str
    lat: float
    lng: float
    role: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class VendorOut(BaseModel):
    id: int
    name: str
    category: str
    description: Optional[str]
    rating: float
    location: str
    is_delivery: bool
    tags: Optional[str]
    image_emoji: str
    score: Optional[float] = None
    reason: Optional[str] = None
    distance_km: Optional[float] = None
    class Config:
        from_attributes = True

class InteractionCreate(BaseModel):
    user_id: int
    vendor_id: int
    action: str

class CategoryStat(BaseModel):
    category: str
    count: int
    emoji: str

class ContextUpdate(BaseModel):
    user_id: int
    lat: float
    lng: float
    location: str

class AdminAnalyticsOut(BaseModel):
    total_users: int
    total_vendors: int
    total_interactions: int
    active_roles: dict
    recommendation_accuracy: float

