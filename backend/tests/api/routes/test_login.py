from fastapi.testclient import TestClient
from sqlmodel import Session

from app import crud
from app.core.config import settings
from app.models import UserCreate


def test_get_access_token(client: TestClient):
    login_data = {
        "username": settings.FIRST_SUPERUSER,
        "password": settings.FIRST_SUPERUSER_PASSWORD,
    }
    r = client.post(f"{settings.API_V1_STR}/login/access-token", data=login_data)
    assert r.status_code == 200
    assert "access_token" in r.json()

def test_get_access_token_incorrect_password(client: TestClient):
    login_data = {
        "username": settings.FIRST_SUPERUSER,
        "password": "wrongpassword",
    }
    r = client.post(f"{settings.API_V1_STR}/login/access-token", data=login_data)
    assert r.status_code == 400

def test_non_superuser_forbidden_login(client: TestClient, db: Session):
    # Ensure there is a normal user
    email = "normaluser@example.com"
    password = "changethis1"
    if not crud.get_user_by_email(session=db, email=email):
        crud.create_user(session=db, user_create=UserCreate(email=email, password=password))

    r = client.post(
        f"{settings.API_V1_STR}/login/access-token",
        data={"username": email, "password": password},
    )
    assert r.status_code == 403

## Recovery and reset password not implemented

# def test_recovery_password(client: TestClient, normal_user_token_headers):
#     email = "test@example.com"
#     r = client.post(
#         f"{settings.API_V1_STR}/password-recovery/{email}",
#         headers=normal_user_token_headers,
#     )
#     assert r.status_code in (200, 404)  # 404 if user doesn't exist

# def test_reset_password_invalid_token(client: TestClient, superuser_token_headers):
#     data = {"new_password": "changethis", "token": "invalid"}
#     r = client.post(
#         f"{settings.API_V1_STR}/reset-password/",
#         headers=superuser_token_headers,
#         json=data,
#     )
#     assert r.status_code == 400
