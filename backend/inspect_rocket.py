import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def inspect_response():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/search"
    
    payload = {
        "query": {
            "current_title": ["HR Manager"],
            "location": ["Chennai"]
        }
    }
    
    headers = {
        "Content-Type": "application/json",
        "Api-Key": api_key
    }
    
    res = requests.post(url, json=payload, headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code in [200, 201]:
        data = res.json()
        print(json.dumps(data, indent=2)[:2000])
    else:
        print(res.text)

if __name__ == "__main__":
    inspect_response()
