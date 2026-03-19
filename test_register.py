
import requests

url = "http://127.0.0.1:8000/api/auth/register"
data = {
    "email": "mk8928644@gmail.com",
    "password": "temporary_password123"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Connection failed: {e}")
