from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    location = Column(String(100), default="Salem, Tamil Nadu")
    lat = Column(Float, default=11.6643)
    lng = Column(Float, default=78.1460)
    role = Column(String(20), default="customer")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    interactions = relationship("Interaction", back_populates="user")
    recommendations = relationship("Recommendation", back_populates="user")


class Vendor(Base):
    __tablename__ = "vendors"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    description = Column(String(300))
    rating = Column(Float, default=4.0)
    lat = Column(Float)
    lng = Column(Float)
    location = Column(String(100))
    is_delivery = Column(Boolean, default=True)
    tags = Column(String(300))
    image_emoji = Column(String(10), default="🏪")
    interactions = relationship("Interaction", back_populates="vendor")
    recommendations = relationship("Recommendation", back_populates="vendor")


class Interaction(Base):
    __tablename__ = "interactions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    vendor_id = Column(Integer, ForeignKey("vendors.id"))
    action = Column(String(20))
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="interactions")
    vendor = relationship("Vendor", back_populates="interactions")


class Recommendation(Base):
    __tablename__ = "recommendations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    vendor_id = Column(Integer, ForeignKey("vendors.id"))
    score = Column(Float, default=0.0)
    reason = Column(String(200))
    context = Column(String(50))
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    user = relationship("User", back_populates="recommendations")
    vendor = relationship("Vendor", back_populates="recommendations")
