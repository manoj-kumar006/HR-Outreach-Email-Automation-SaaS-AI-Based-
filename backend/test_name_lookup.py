import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_lookup_by_name():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/person/lookup"
    params = {
        "name": "Nagaraj N",
        "current_employer": "DHL IT Services"
    }
    headers = {
        "Api-Key": api_key,
        "Content-Type": "application/json"
    }
    
    print(f"Testing lookup for {params['name']} at {params['current_employer']}")
    res = requests.get(url, params=params, headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code == 200:
        data = res.json()
        print(json.dumps(data, indent=2))
    else:
        print(res.text)

if __name__ == "__main__":
    test_lookup_by_name()
