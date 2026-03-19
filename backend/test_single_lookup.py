import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_single_lookup():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/person/lookup"
    params = {"id": 348993454}
    headers = {
        "Api-Key": api_key,
        "Content-Type": "application/json"
    }
    
    print(f"Testing lookup for ID: {params['id']}")
    res = requests.get(url, params=params, headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code == 200:
        print(json.dumps(res.json(), indent=2))
    else:
        print(res.text)

if __name__ == "__main__":
    test_single_lookup()
