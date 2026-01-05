import logging
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import sentry_sdk
from fastapi import FastAPI
from fastapi.routing import APIRoute
from starlette.middleware.cors import CORSMiddleware

from app.api.main import api_router
from app.api.routes import preload_models
from app.core.config import settings

logging.basicConfig(
    level=logging.INFO,  # show INFO and above
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)

def custom_generate_unique_id(route: APIRoute) -> str:
    """Generate a stable unique id; fall back safely if no tags are provided."""
    if route.tags:
        return f"{route.tags[0]}-{route.name}"
    # Use route name (FastAPI ensures uniqueness within app) or path fallback
    return route.name or route.path.replace("/", "-").strip("-")


if settings.SENTRY_DSN and settings.ENVIRONMENT != "local":
    sentry_sdk.init(dsn=str(settings.SENTRY_DSN), enable_tracing=True)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:  # noqa: ARG001
    """App lifespan: preload models on startup without using deprecated events."""
    try:
        preload_models()
        logger.info(
            "Model preloading initiated - first requests may be slower until models are loaded"
        )
    except Exception as e:
        logger.warning("Failed to start model preloading: %s", e)
    # Startup complete
    yield
    # Place any async cleanup here if needed in future


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    generate_unique_id_function=custom_generate_unique_id,
    lifespan=lifespan,
)

# Set all CORS enabled origins
logger = logging.getLogger(__name__)
if settings.all_cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.all_cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    logger.info("[startup] CORS enabled for origins: %s", settings.all_cors_origins)
else:
    logger.warning("[startup] CORS not configured; requests from browsers may fail.")

app.include_router(api_router, prefix=settings.API_V1_STR)
