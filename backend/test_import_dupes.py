import requests

url = "http://127.0.0.1:8000/api/import_contacts"
payload = {
    "contacts": [
        {"email": "duplicate@test.com", "name": "User 1"},
        {"email": "duplicate@test.com", "name": "User 2"}
    ]
}
headers = {"Content-Type": "application/json"}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
