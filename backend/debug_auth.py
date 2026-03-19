import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def debug_auth():
    api_key = os.getenv("APOLLO_API_KEY")
    print(f"Testing key: {api_key}")
    
    endpoints = [
        "https://api.apollo.io/v1/people/search",
        "https://api.apollo.io/v1/mixed_people/search"
    ]
    
    for url in endpoints:
        print(f"\n--- Testing Endpoint: {url} ---")
        
        # Test 1: X-Api-Key Header
        headers = {"X-Api-Key": api_key, "Content-Type": "application/json"}
        payload = {"q_keywords": "HR", "page": 1}
        try:
            r1 = requests.post(url, json=payload, headers=headers)
            print(f"Header Auth (X-Api-Key): {r1.status_code}")
            if r1.status_code == 200:
                print("Success!")
            else:
                print(f"Fail: {r1.text[:100]}")
        except Exception as e:
            print(f"Error 1: {e}")

        # Test 2: api_key in Payload
        headers = {"Content-Type": "application/json"}
        payload = {"api_key": api_key, "q_keywords": "HR", "page": 1}
        try:
            r2 = requests.post(url, json=payload, headers=headers)
            print(f"Payload Auth (api_key): {r2.status_code}")
            if r2.status_code == 200:
                print("Success!")
            else:
                print(f"Fail: {r2.text[:100]}")
        except Exception as e:
            print(f"Error 2: {e}")

if __name__ == "__main__":
    debug_auth()
