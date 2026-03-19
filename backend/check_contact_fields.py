import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def check_keys():
    h = {'X-Api-Key': key}
    r = requests.post('https://api.apollo.io/v1/contacts/search', json={}, headers=h)
    if r.status_code == 200:
        c = r.json()['contacts'][0]
        print(f"Keys: {list(c.keys())}")
        print(f"Name: {c.get('first_name')} {c.get('last_name')}")
        print(f"Email: {c.get('email')}")
        print(f"Title: {c.get('title')}")
        print(f"Org: {c.get('organization_name')}")
    else:
        print(f"Error {r.status_code}: {r.text}")

if __name__ == "__main__":
    check_keys()
