import importlib.util
import textwrap
from collections.abc import Generator
from typing import Any

import pytest

# Fast preflight to avoid ModuleNotFoundError during collection. Keep this minimal.
_REQUIRED_MODULES = [
    "httpx",  # FastAPI TestClient dependency
    "pydantic_settings",
    "jwt",  # PyJWT
    "passlib",
    "bcrypt",
    "psycopg",
    "emails",
    "jinja2",
    "tenacity",
]


def _missing_modules() -> list[str]:
    missing: list[str] = []
    for name in _REQUIRED_MODULES:
        if importlib.util.find_spec(name) is None:
            missing.append(name)
    return missing


def _preflight_or_exit() -> None:
    missing = _missing_modules()
    if not missing:
        return
    win_cmds = [
        "python -m venv .venv",
        r".\.venv\Scripts\Activate.ps1",
        "python -m pip install -r requirements.txt",
    ]
    alt_cmd = "python -m pip install " + " ".join(missing)
    msg = textwrap.dedent(

            "Missing required Python packages for backend tests: "
            + ", ".join(missing)
            + ".\n\nTo install quickly on Windows PowerShell:\n"
            + "  1) Create/activate a venv (recommended):\n"
            + f"     {win_cmds[0]}\n"
            + f"     {win_cmds[1]}\n"
            + "  2) Install project requirements:\n"
            + f"     {win_cmds[2]}\n\n"
            + "Alternatively, install just the missing ones:\n"
            + f"     {alt_cmd}\n\n"
            + "After installing, re-run: pytest -q"

    ).strip()
    pytest.exit(msg)


# Run preflight as early as possible so missing deps are reported before test imports
_preflight_or_exit()


def pytest_sessionstart(session: pytest.Session) -> None:  # noqa: ARG001 (pytest hook signature)
    # Keep hook to catch cases where conftest is reloaded without running module-level code
    _preflight_or_exit()


@pytest.fixture(scope="session", autouse=True)
def db() -> Generator[Any, None, None]:
    # Use a local SQLite DB for tests to avoid requiring a running Postgres
    from sqlmodel import Session, SQLModel, create_engine, delete

    test_engine = create_engine("sqlite:///./test.db", connect_args={"check_same_thread": False})

    # Override the application engine and get_session to point to SQLite
    import app.core.db as core_db

    core_db.engine = test_engine

    def _get_test_session():
        with Session(test_engine) as session:
            yield session

    core_db.get_session = _get_test_session  # type: ignore

    # Also override API dependency to use the SQLite engine
    import app.api.deps as deps
    # Capture the original dependency function object and override via FastAPI
    original_get_db = deps.get_db

    def _deps_get_db():
        with Session(test_engine) as session:
            yield session

    # Ensure FastAPI uses our override for all routes depending on get_db
    from app.main import app as fastapi_app
    fastapi_app.dependency_overrides[original_get_db] = _deps_get_db  # type: ignore

    # Create tables and seed superuser
    SQLModel.metadata.create_all(test_engine)

    with Session(test_engine) as session:
        from app.core.db import init_db

        init_db(session)
        yield session
        # Cleanup users created during tests
        from app.models import User

        statement = delete(User)
        session.execute(statement)
        session.commit()


@pytest.fixture(scope="module")
def client() -> Generator[Any, None, None]:
    # Import here to ensure preflight runs before loading heavy modules
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as c:
        yield c


@pytest.fixture()
def superuser_token_headers(client, ensure_superuser):  # noqa: ARG001
    # This ensures the password is reset before the token is generated
    from app.core.config import settings

    login_data = {
        "username": settings.FIRST_SUPERUSER,
        "password": settings.FIRST_SUPERUSER_PASSWORD,
    }
    r = client.post(f"{settings.API_V1_STR}/login/access-token", data=login_data)
    tokens = r.json()
    a_token = tokens["access_token"]
    headers = {"Authorization": f"Bearer {a_token}"}
    return headers

@pytest.fixture(scope="function")
def ensure_superuser(db):  # noqa: ARG001
    from app import crud
    from app.core.config import settings
    from app.core.security import get_password_hash
    from app.models import UserCreate

    user = crud.get_user_by_email(session=db, email=settings.FIRST_SUPERUSER)
    if not user:
        user_in = UserCreate(
            email=settings.FIRST_SUPERUSER,
            password=settings.FIRST_SUPERUSER_PASSWORD,
            is_superuser=True,
        )
        user = crud.create_user(session=db, user_create=user_in)
    else:
        # Always reset password to known value
        user.hashed_password = get_password_hash(settings.FIRST_SUPERUSER_PASSWORD)
        db.add(user)
        db.commit()
    yield user

@pytest.fixture(scope="session", autouse=True)
def create_test_db_tables():
    # Tables are created in the db() fixture using the SQLite test engine
    # This fixture remains for backward compatibility and does no extra work
    yield
