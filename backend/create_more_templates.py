from database import SessionLocal, Template, User
import sys

def add_more_it_templates():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.is_main_admin == True).first()
        if not user:
            user = db.query(User).first()
        
        if not user:
            print("No user found in the database. Please register first.")
            return

        it_template_2 = Template(
            name="IT Leadership Outreach (Direct & Professional)",
            subject="Streamlining [Company Name] Technical Debt // Let's Talk",
            body="""Hi [Name],

Managing [Company Name]’s IT infrastructure in today’s landscape is a complex challenge, especially with the current push towards AI and cloud-native standards. 

I’m reaching out because I help IT leaders like yourself eliminate technical debt and automate security protocols without disrupting your current sprint cycles. 

I’m happy to share how we recently helped [Industry Peer] save over [Benefit] by optimizing their [Service/Component]. 

Are you free for 10 minutes next Tuesday or Wednesday?

Best regards,
[Your Name]""",
            owner_id=user.id
        )

        db.add(it_template_2)
        db.commit()
        print(f"Successfully added 'IT Leadership Outreach' for user: {user.email}")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    add_more_it_templates()
