import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def check():
    h = {'X-Api-Key': key}
    r = requests.post('https://api.apollo.io/v1/contacts/search', json={'page': 1}, headers=h)
    if r.status_code == 200:
        c = r.json()['contacts'][0]
        print(f"Name: {c.get('first_name')} {c.get('last_name')}")
        print(f"Title: {c.get('title')}")
        print(f"Org: {c.get('organization_name')}")
        print(f"City: {c.get('city')}")
        print(f"State: {c.get('state')}")
        print(f"Email: {c.get('email')}")
    else:
        print(f"Error {r.status_code}")

if __name__ == "__main__":
    check()
