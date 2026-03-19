import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_final():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/search"
    
    variants = [
        {"query": {"job_title": "HR Manager"}},
        {"query": {"title": "HR Manager"}},
        {"query": {"current_title": "HR Manager"}},
        {"query": {"keyword": "HR Manager"}}
    ]
    
    headers = {
        "Content-Type": "application/json",
        "Api-Key": api_key
    }
    
    for payload in variants:
        print(f"\nTesting Payload: {payload}")
        try:
            response = requests.post(url, json=payload, headers=headers)
            print(f"Status: {response.status_code}")
            if response.status_code == 200:
                print("Success!")
                print(json.dumps(response.json(), indent=2)[:200])
                break
            else:
                print(f"Error: {response.text}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    test_final()
