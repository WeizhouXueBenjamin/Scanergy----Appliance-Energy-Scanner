from fastapi import APIRouter

from app.api.routes import appliances as appliances_routes
from app.api.routes import login, ocr, users, utils
from app.api.routes import scanned_images as scanned_images_routes

api_router = APIRouter()
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(ocr.router)
api_router.include_router(appliances_routes.router)
api_router.include_router(scanned_images_routes.router)


# Private seeding routes disabled; not used by the frontend
