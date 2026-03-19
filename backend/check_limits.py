import os
import requests
from dotenv import load_dotenv

load_dotenv()

def check_limits():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/search"
    payload = {"query": {"name": ["Test"]}, "page_size": 1}
    headers = {"Api-Key": api_key, "Content-Type": "application/json"}
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        print(f"Status: {response.status_code}")
        # Print relevant headers
        for h in ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset', 'Retry-After']:
            if h in response.headers:
                print(f"{h}: {response.headers[h]}")
            elif h.lower() in response.headers:
                print(f"{h}: {response.headers[h.lower()]}")
        
        if response.status_code == 429:
            print(f"Body: {response.text}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_limits()
