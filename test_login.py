import requests

url = "http://127.0.0.1:8000/api/auth/login"
data = {
    "username": "mk8928644@gmail.com",
    "password": "temporary_password123"
}

try:
    # FastAPI OAuth2PasswordRequestForm expects form-data
    response = requests.post(url, data=data)
    print(f"Status: {response.status_code}")
    print(f"Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
