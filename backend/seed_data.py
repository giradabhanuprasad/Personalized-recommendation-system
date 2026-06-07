"""Run: python seed_data.py  BEFORE starting the server"""
from database import engine, SessionLocal
from models import Base, User, Vendor, Interaction
from passlib.context import CryptContext

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
Base.metadata.create_all(bind=engine)
db = SessionLocal()

db.query(Interaction).delete(); db.query(Vendor).delete(); db.query(User).delete(); db.commit()

users = [
    User(name="Admin User", email="admin@demo.com", password_hash=pwd.hash("admin123"),
         location="Salem, Tamil Nadu", lat=11.6643, lng=78.1460, role="admin"),
    User(name="New User", email="new@demo.com", password_hash=pwd.hash("demo123"),
         location="Salem, Tamil Nadu", lat=11.6643, lng=78.1460, role="customer"),
    User(name="Bhanu (Grocery Shopper)", email="bhanu@demo.com", password_hash=pwd.hash("demo123"),
         location="Shevapet, Salem", lat=11.6700, lng=78.1480, role="customer"),
    User(name="Priya (Food Lover)", email="priya@demo.com", password_hash=pwd.hash("demo123"),
         location="Fairlands, Salem", lat=11.6790, lng=78.1390, role="customer"),
]
db.add_all(users); db.commit()
[db.refresh(u) for u in users]

vendors = [
    Vendor(name="FreshMart Salem", category="grocery",
           description="Premium grocery with fresh produce and daily essentials",
           rating=4.8, lat=11.6650, lng=78.1465, location="Fairlands, Salem",
           is_delivery=True, tags="fresh,organic,daily,vegetables,fruits", image_emoji="🛒"),
    Vendor(name="Salem Supermart", category="grocery",
           description="Wide range of grocery items at affordable prices",
           rating=4.3, lat=11.6680, lng=78.1440, location="Junction, Salem",
           is_delivery=True, tags="grocery,affordable,bulk,daily", image_emoji="🛒"),
    Vendor(name="Green Basket", category="grocery",
           description="Organic and natural products sourced locally",
           rating=4.6, lat=11.6620, lng=78.1500, location="Alagapuram, Salem",
           is_delivery=True, tags="organic,natural,fresh,healthy", image_emoji="🛒"),
    Vendor(name="Taste of Salem", category="restaurant",
           description="Authentic Tamil Nadu cuisine with special biryanis and curries",
           rating=4.7, lat=11.6710, lng=78.1510, location="Fort, Salem",
           is_delivery=True, tags="biryani,tamil,lunch,dinner,fast", image_emoji="🍽️"),
    Vendor(name="Spice Garden", category="restaurant",
           description="Multi-cuisine restaurant with family dining experience",
           rating=4.4, lat=11.6730, lng=78.1490, location="Swarnapuri, Salem",
           is_delivery=True, tags="multicuisine,family,dinner,lunch", image_emoji="🍽️"),
    Vendor(name="Idli House", category="restaurant",
           description="Traditional South Indian breakfast and tiffin items",
           rating=4.5, lat=11.6660, lng=78.1470, location="Shevapet, Salem",
           is_delivery=False, tags="idli,dosa,breakfast,morning,tiffin", image_emoji="🍽️"),
    Vendor(name="Salem Dairy Fresh", category="dairy",
           description="Farm-fresh milk, curd, paneer and dairy products daily",
           rating=4.8, lat=11.6640, lng=78.1430, location="Kondalampatti, Salem",
           is_delivery=True, tags="milk,curd,paneer,fresh,daily,morning", image_emoji="🥛"),
    Vendor(name="Aavin Salem", category="dairy",
           description="Government dairy cooperative supplying quality milk products",
           rating=4.5, lat=11.6600, lng=78.1455, location="Shevapet, Salem",
           is_delivery=True, tags="aavin,milk,butter,ghee,quality", image_emoji="🥛"),
    Vendor(name="Morning Bakes", category="bakery",
           description="Freshly baked bread, cakes, and pastries every morning",
           rating=4.7, lat=11.6670, lng=78.1450, location="Fairlands, Salem",
           is_delivery=True, tags="bread,cake,pastry,morning,fresh,bake", image_emoji="🥐"),
    Vendor(name="Salem Cake House", category="bakery",
           description="Custom cakes, cupcakes, and birthday specials",
           rating=4.4, lat=11.6720, lng=78.1480, location="Junction, Salem",
           is_delivery=True, tags="cake,birthday,custom,sweet,dessert", image_emoji="🥐"),
    Vendor(name="MedPlus Salem", category="pharmacy",
           description="Complete pharmacy with medicines and health products",
           rating=4.6, lat=11.6655, lng=78.1490, location="Alagapuram, Salem",
           is_delivery=True, tags="medicine,health,24hr,pharmacy", image_emoji="💊"),
    Vendor(name="Apollo Pharmacy", category="pharmacy",
           description="Apollo certified pharmacy with doctor consultation",
           rating=4.7, lat=11.6695, lng=78.1510, location="Fort Road, Salem",
           is_delivery=True, tags="apollo,medicine,doctor,health,certified", image_emoji="💊"),
    Vendor(name="Salem Vegetable Market", category="vegetables",
           description="Fresh vegetables directly from farmers at lowest prices",
           rating=4.5, lat=11.6630, lng=78.1445, location="Old Bus Stand, Salem",
           is_delivery=False, tags="vegetables,fresh,farmer,cheap,daily", image_emoji="🥦"),
    Vendor(name="Green Valley Veggies", category="vegetables",
           description="Home delivery of fresh vegetables every morning",
           rating=4.3, lat=11.6685, lng=78.1420, location="Hastampatti, Salem",
           is_delivery=True, tags="vegetables,delivery,morning,fresh", image_emoji="🥦"),
    Vendor(name="Fruit Paradise", category="fruits",
           description="Seasonal fruits, exotic varieties and fresh juices",
           rating=4.6, lat=11.6660, lng=78.1510, location="Swarnapuri, Salem",
           is_delivery=True, tags="fruits,juice,seasonal,exotic,fresh", image_emoji="🍎"),
    Vendor(name="Tech Zone Salem", category="electronics",
           description="Mobile phones, accessories and electronic repairs",
           rating=4.2, lat=11.6715, lng=78.1465, location="Five Roads, Salem",
           is_delivery=False, tags="mobile,electronics,repair,accessories", image_emoji="📱"),
]
db.add_all(vendors); db.commit()
[db.refresh(v) for v in vendors]

interactions = [
    # Bhanu - grocery shopper
    Interaction(user_id=users[1].id, vendor_id=vendors[0].id, action="purchase"),
    Interaction(user_id=users[1].id, vendor_id=vendors[0].id, action="purchase"),
    Interaction(user_id=users[1].id, vendor_id=vendors[6].id, action="purchase"),
    Interaction(user_id=users[1].id, vendor_id=vendors[7].id, action="purchase"),
    Interaction(user_id=users[1].id, vendor_id=vendors[12].id, action="purchase"),
    Interaction(user_id=users[1].id, vendor_id=vendors[1].id, action="click"),
    Interaction(user_id=users[1].id, vendor_id=vendors[8].id, action="like"),
    # Priya - food lover
    Interaction(user_id=users[2].id, vendor_id=vendors[3].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[3].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[4].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[5].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[8].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[9].id, action="purchase"),
    Interaction(user_id=users[2].id, vendor_id=vendors[3].id, action="like"),
    Interaction(user_id=users[2].id, vendor_id=vendors[14].id, action="click"),
]
db.add_all(interactions); db.commit()

print("✅ Seed complete!")
print("   Users: 3 | Vendors: 16 | Interactions: 15")
print("\n   📧 new@demo.com   / demo123  → New User")
print("   📧 bhanu@demo.com / demo123  → Grocery Shopper")
print("   📧 priya@demo.com / demo123  → Food Lover")
db.close()
