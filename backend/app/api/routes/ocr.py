# OCR route using OpenAI to analyse energy-label images and return parsed JSON.
import json
import logging
from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.services.openai_ocr import process_with_openai

router = APIRouter(prefix="/ocr", tags=["ocr"])
logger = logging.getLogger(__name__)

@router.post("/analyse")
async def analyse_energy_label(image: UploadFile = File(...)) -> dict[str, Any]:
    validate_image_type(image)
    log_received_image(image)

    try:
        content = await read_image_bytes(image)
        raw = process_with_openai(content)
        return json.loads(raw)
    except Exception as e:
        logger.error(f"Error processing image (flat): {e}")
        raise HTTPException(status_code=500, detail=f"Error occurs during analysing: {str(e)}")


def validate_image_type(image: UploadFile) -> None:
    allowed = {"image/png", "image/jpeg", "image/jpg", "image/webp"}
    if image.content_type not in allowed:
        raise HTTPException(status_code=415, detail="Unsupported file type. Please upload an image.")


def log_received_image(image: UploadFile) -> None:
    logger.warning(f"Received image: {image.filename}, content type: {image.content_type}")


async def read_image_bytes(image: UploadFile) -> bytes:
    return await image.read()