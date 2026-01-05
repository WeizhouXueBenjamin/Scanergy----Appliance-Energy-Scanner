from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from passlib.context import CryptContext

from app.core.config import settings

# Prefer bcrypt_sha256 to avoid bcrypt's 72-byte password limit.
# Keep plain bcrypt for backward compatibility with existing hashes in DB.
pwd_context = CryptContext(
    schemes=["bcrypt_sha256", "bcrypt"],
    deprecated="auto",
)


ALGORITHM = "HS256"


def create_access_token(subject: str | Any, expires_delta: timedelta) -> str:
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except ValueError as e:
        # Workaround for bcrypt backend raising on >72 byte passwords.
        # If stored hash is legacy bcrypt (not bcrypt_sha256), bcrypt truncates
        # input to 72 bytes. Retry with truncated secret to avoid 500s.
        if "longer than 72 bytes" in str(e).lower():
            try:
                return pwd_context.verify(plain_password[:72], hashed_password)
            except Exception:
                return False
        return False


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
