# Authentication helpers for admin validation, token creation, recovery email flow, and password updates.
from datetime import timedelta
from http import HTTPStatus
from typing import Any

from app import crud
from app.api.deps import SessionDep
from app.core import security
from app.core.config import settings
from app.core.security import get_password_hash
from fastapi import HTTPException


def authenticate_admin_or_raise(session: SessionDep, email: str, password: str) -> Any:
    user = crud.authenticate(session=session, email=email, password=password)
    if not user:
        raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="Incorrect email or password!")
    if not user.is_active:
        raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="Inactive user!")
    ensure_admin_or_403(user)
    return user


def create_bearer_token_for_user(user_id) -> str:
    minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES
    lifespan = timedelta(minutes=minutes)
    return security.create_access_token(user_id, expires_delta=lifespan)


def get_user_by_email_or_404(session: SessionDep, email: str) -> Any:
    user = crud.get_user_by_email(session=session, email=email)
    if not user:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="User not found")
    return user


def ensure_admin_or_403(user) -> None:
    if not user.is_superuser:
        raise HTTPException(status_code=HTTPStatus.FORBIDDEN, detail="Admin access only")


def maybe_send_recovery_email(email: str, token: str) -> None:
    if settings.emails_enabled and settings.SMTP_HOST:
        send_recovery_email(email, token)


def require_email_configured_or_503() -> None:
    if not (settings.emails_enabled and settings.SMTP_HOST):
        raise HTTPException(
            status_code=HTTPStatus.SERVICE_UNAVAILABLE,
            detail="Email not configured; password recovery is disabled in production.",
        )


def send_recovery_email(email: str, token: str) -> None:
    from app.utils import generate_reset_password_email, send_email

    email_data = generate_reset_password_email(email_to=email, email=email, token=token)
    send_email(email_to=email, subject=email_data.subject, html_content=email_data.html_content)


def verify_token_or_400(token: str) -> str:
    from app.utils import verify_password_reset_token

    email = verify_password_reset_token(token)
    if not email:
        raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="Invalid token")
    return email


def update_user_password(session: SessionDep, user, new_password: str) -> None:
    user.hashed_password = get_password_hash(new_password)
    session.add(user)
    session.commit()
