
import os
import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from database import SessionLocal, User
from main import register, UserCreate, get_password_hash

db = SessionLocal()
from database import engine, SessionLocal, Base, User, Recipient, Campaign, EmailLog, Account
Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    user_data = UserCreate(email="mk8928644@gmail.com", password="password123")
    # Manually check if user already exists
    # If not, create
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user:
        from main import get_password_hash
        user = User(
            email=user_data.email, 
            hashed_password=get_password_hash(user_data.password),
            is_admin=True,
            is_main_admin=True,
            credits=1000,
            daily_limit=500
        )
        db.add(user)
        db.commit()
    print(f"User created or exists: {user.email}")
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
