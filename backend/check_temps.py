from database import SessionLocal, Template
db = SessionLocal()
temps = db.query(Template).all()
for t in temps:
    print(f"ID: {t.id}, Name: {t.name}")
db.close()
