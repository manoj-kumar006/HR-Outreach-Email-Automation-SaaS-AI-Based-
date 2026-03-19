from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
try:
    p = "password123"
    h = pwd_context.hash(p)
    print(f"Hash: {h}")
except Exception as e:
    print(f"Error: {e}")
