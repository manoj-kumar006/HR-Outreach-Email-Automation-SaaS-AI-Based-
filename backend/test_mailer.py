import os
from dotenv import load_dotenv
from mailer import send_emails_task

load_dotenv()

def test_email():
    print("Testing mailer...")
    send_emails_task("Test Email", "Testing my automation app", ["muthurasu6319@gmail.com"])
    print("Test finished.")

if __name__ == "__main__":
    test_email()
