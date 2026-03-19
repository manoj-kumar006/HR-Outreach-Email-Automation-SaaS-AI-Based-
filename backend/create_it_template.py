from database import SessionLocal, Template, User
import sys

def add_it_template():
    db = SessionLocal()
    try:
        # Get the first admin or main user
        user = db.query(User).filter(User.is_main_admin == True).first()
        if not user:
            user = db.query(User).first()
        
        if not user:
            print("No user found in the database. Please register first.")
            return

        # Check if template already exists to avoid duplicates
        existing = db.query(Template).filter(Template.name == "High-Impact IT Strategic Outreach").first()
        if existing:
            print("Template already exists!")
            return

        it_template = Template(
            name="High-Impact IT Strategic Outreach",
            subject="[Company Name] // Scalability & Tech Optimization",
            body="""Hi [Name],

I’ve been tracking [Company Name]’s technical trajectory, and it’s impressive to see how your team is navigating the current shift towards modern infrastructure and [Specific IT Trend].

I specialize in high-performance software engineering and DevOps automation that helps IT departments reduce operational overhead while accelerating deployment cycles.

I’d love to share a few insights specifically gathered about [Company Name]’s technology stack and where I see potential for immediate optimization or cost-saving.

Do you have 10 minutes for a brief sync later this week?

Best regards,
[Your Name]""",
            owner_id=user.id
        )

        db.add(it_template)
        db.commit()
        print(f"Successfully added 'High-Impact IT Strategic Outreach' template for user: {user.email}")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    add_it_template()
