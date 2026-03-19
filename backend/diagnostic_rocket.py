import os
import requests
from dotenv import load_dotenv

load_dotenv()

def diagnostic():
    key = os.getenv("ROCKETREACH_API_KEY")
    print(f"Key: {key}")
    
    # Try multiple common endpoint patterns
    variants = [
        ("POST", "https://api.rocketreach.co/v2/search"),
        ("POST", "https://api.rocketreach.co/v2/person/search"),
        ("GET",  "https://api.rocketreach.co/v2/search"),
        ("POST", "https://api.rocketreach.co/v1/search")
    ]
    
    payload = {"query": {"name": "Test"}}
    
    for method, url in variants:
        print(f"\n--- Testing {method} {url} ---")
        headers = {
            "Api-Key": key,
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        try:
            if method == "POST":
                res = requests.post(url, json=payload, headers=headers, timeout=10)
            else:
                res = requests.get(url, params={"name": "Test"}, headers=headers, timeout=10)
            
            print(f"Status: {res.status_code}")
            print(f"Content-Type: {res.headers.get('Content-Type')}")
            if "application/json" in res.headers.get("Content-Type", "").lower():
                print(f"Response: {res.json()}")
            else:
                print(f"Response (first 200 chars): {res.text[:200]}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    diagnostic()
