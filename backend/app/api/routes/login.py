# Auth routes for admin login, password recovery, and password reset.
from datetime import timedelta
from typing import Annotated
from http import HTTPStatus

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm

from app import crud
from app.api.deps import SessionDep
from app.core import security
from app.core.config import settings
from app.core.security import get_password_hash
from app.models import Message, NewPassword
from app.utils import (
    generate_password_reset_token,
    generate_reset_password_email,
    send_email,
    verify_password_reset_token,
)
from app.services.auth_service import (
    authenticate_admin_or_raise,
    create_bearer_token_for_user,
    ensure_admin_or_403,
    get_user_by_email_or_404,
    maybe_send_recovery_email,
    require_email_configured_or_503,
    send_recovery_email,
    update_user_password,
    verify_token_or_400,
)

router = APIRouter(tags=["login"])

@router.post("/login/access-token")
def login_access_token(
    session: SessionDep,
    form_data: OAuth2PasswordRequestForm = Depends(),
) -> dict:
    user = authenticate_admin_or_raise(session, form_data.username, form_data.password)
    token = create_bearer_token_for_user(user.id)
    return {"access_token": token, "token_type": "bearer"}

@router.post("/password-recovery/{email}")
def recover_password(email: str, session: SessionDep) -> Message:
    user = get_user_by_email_or_404(session, email)
    ensure_admin_or_403(user)
    token = generate_password_reset_token(email=email)

    if settings.ENVIRONMENT != "production":
        maybe_send_recovery_email(email, token)
        return Message(message="Recovery token generated.")

    require_email_configured_or_503()
    send_recovery_email(email, token)
    return Message(message="Password recovery email sent")

@router.post("/reset-password/")
def reset_password(session: SessionDep, body: NewPassword) -> Message:
    email = verify_token_or_400(body.token)
    user = get_user_by_email_or_404(session, email)
    ensure_admin_or_403(user)
    update_user_password(session, user, body.new_password)
    return Message(message="Password updated successfully")
