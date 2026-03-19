import os
import requests
from dotenv import load_dotenv

load_dotenv()

def test_rocketreach():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    print(f"Testing RocketReach with key: {api_key}")
    
    url = "https://api.rocketreach.co/v2/search"
    # Try a minimal query
    payload = {
        "query": {
            "name": "John Doe"
        }
    }
    
    # Try different header names
    header_variants = [
        {"Api-Key": api_key},
        {"api-key": api_key},
        {"X-Api-Key": api_key},
        {"Authorization": f"Token {api_key}"}
    ]
    
    for headers in header_variants:
        headers["Content-Type"] = "application/json"
        print(f"\n--- Testing Headers: {headers.keys()} ---")
        try:
            response = requests.post(url, json=payload, headers=headers, allow_redirects=False)
            print(f"Status Code: {response.status_code}")
            print(f"Location Header: {response.headers.get('Location')}")
            if response.status_code == 200:
                print(f"Success! Response: {response.text[:200]}")
            else:
                print(f"Fail: {response.text[:100]}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    test_rocketreach()
