# api/routes/__init__.py
# Initializes logging, environment variables, and a lazily loaded OpenAI client for route modules.
import logging
import os
import sys
from typing import Any

from dotenv import load_dotenv


def setup_logging() -> None:
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)

    handler = logging.StreamHandler(sys.stdout)
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    handler.setFormatter(formatter)

    logger.addHandler(handler)

    logger.propagate = False

setup_logging()
load_dotenv()
logger: logging.Logger = logging.getLogger(__name__)
_openai_client: Any | None = None

# Model loading status tracking
_models_loading: dict[str, bool] = {"openai": False}

def initialize_openai_client() -> Any:
    global _openai_client
    if _openai_client is not None:
        return _openai_client

    try:
        from dotenv import find_dotenv, load_dotenv
        from openai import OpenAI

        dotenv_path = find_dotenv()
        if dotenv_path:
            load_dotenv(dotenv_path)
            logger.debug(f"Loaded .env from {dotenv_path}")
        else:
            # Fallback to default behavior (won't find parent by default)
            load_dotenv()
            logger.debug("No .env file found via find_dotenv; attempted default load.")

        OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
        if not OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY not found in environment variables")

        _openai_client = OpenAI(api_key=OPENAI_API_KEY)
        logger.info("OpenAI client initialized successfully")
        return _openai_client

    except Exception as e:
        logger.error(f"Error initializing OpenAI client: {e}")
        raise Exception(f"Error initializing OpenAI client: {e}")

def get_roberta_pipeline() -> None:
    raise RuntimeError("RoBERTa has been removed from this project.")

def get_openai_client() -> Any:
    global _openai_client, _models_loading
    if _openai_client is None:
        if _models_loading["openai"]:
            # Client is currently loading, wait a bit and try again
            import time
            time.sleep(0.1)
            return get_openai_client()

        _models_loading["openai"] = True
        logger.info("Initializing OpenAI client...")
        try:
            return initialize_openai_client()
        except Exception as e:
            _models_loading["openai"] = False
            logger.error(f"Failed to lazily initialize OpenAI client: {e}")
            raise Exception("OpenAI client not initialized")
    return _openai_client

def preload_models() -> None:
    """
    Preload all models in the background to avoid first-request delays.
    This should be called during application startup.
    """
    import threading

    def load_openai() -> None:
        try:
            get_openai_client()
            logger.warning("OpenAI client preloaded successfully")
        except Exception as e:
            logger.warning(f"Failed to preload OpenAI client: {e}")

    # Start loading models in background thread
    threading.Thread(target=load_openai, daemon=True).start()

    logger.info("Model preloading started in background threads")
