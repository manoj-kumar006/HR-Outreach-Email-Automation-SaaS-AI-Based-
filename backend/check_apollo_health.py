import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def check():
    # Test Header Auth
    headers = {"X-Api-Key": key}
    r = requests.get("https://api.apollo.io/v1/auth/health", headers=headers)
    print(f"Header Auth (X-Api-Key): {r.status_code}")
    print(f"Body: {r.text}")

    # Test Body Auth
    r = requests.get(f"https://api.apollo.io/v1/auth/health?api_key={key}")
    print(f"\nQuery Param Auth (api_key): {r.status_code}")
    print(f"Body: {r.text}")

if __name__ == "__main__":
    check()
