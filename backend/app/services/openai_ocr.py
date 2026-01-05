# Service to call OpenAI with an energy-label prompt and return parsed OCR output text.
import base64
import logging
from pathlib import Path
from typing import Any

from app.api.routes import get_openai_client
from app.core.config import settings

logger = logging.getLogger(__name__)


def _default_prompt_path() -> Path:
    # Default to the packaged prompt file under app/prompts/
    return Path(__file__).resolve().parent.parent / "prompts" / "energy_label_prompt.txt"


def _load_prompt_text() -> str:
    env_path = settings.ENERGY_LABEL_PROMPT_PATH
    path = Path(env_path) if env_path else _default_prompt_path()
    try:
        return path.read_text(encoding="utf-8")
    except Exception as e:
        logger.error(f"Failed to read prompt file at {path}: {e}")
        raise


def process_with_openai(image_bytes: bytes) -> str:
    _openai_client = get_openai_client()
    base64_image = base64.b64encode(image_bytes).decode("utf-8")

    try:
        response = _openai_client.responses.create(
            model="gpt-4.1",
            input=[
                {
                    "role": "user",
                    "content": [
                        {"type": "input_text", "text": _load_prompt_text()},
                        {"type": "input_image", "image_url": f"data:image/jpeg;base64,{base64_image}"},
                    ],
                }
            ],
        )

        if not response:
            logger.error("OpenAI API returned None response")
            raise ValueError("OpenAI API returned None response")

        output: Any = getattr(response, "output_text", None)
        
        if output is None:
            logger.error("OpenAI API response missing output_text")
            raise ValueError("OpenAI API response missing output_text")

        logger.info("OpenAI response received")
        return str(output)

    except Exception as e:
        logger.error(f"Error calling OpenAI API: {e}")
        raise ValueError(f"OpenAI API call failed: {str(e)}")
