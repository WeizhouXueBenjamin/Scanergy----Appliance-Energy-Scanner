# Routes to create, update, list, delete, and serve scanned images and their appliance/voltage links.
import datetime
import mimetypes
import os
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from sqlmodel import Session, SQLModel, select

from app.core.db import get_session
from app.models import Appliance, ApplianceVoltage, ScannedImage, Voltage
from app.services.scanned_images_service import (
    get_scan_or_404,
    apply_basic_scan_updates,
    relink_av_if_provided,
    get_linked_av_or_422,
    update_voltage_reference_if_needed,
    update_av_numeric_fields,
    update_appliance_fields,
)

router = APIRouter(prefix="/scanned-images", tags=["scanned-images"])


class ScannedImageCreate(SQLModel):
    image_url: str
    av_id: uuid.UUID | None = None
    sku: str | None = None
    brand: str | None = None
    notes: str | None = None


class ScannedImageRead(SQLModel):
    id: uuid.UUID
    image_url: str
    av_id: uuid.UUID | None = None
    appliance_model: str | None = None
    sku: str | None = None
    brand: str | None = None
    voltage: float | None = None
    current: float | None = None
    wattage: float | None = None
    surge: float | None = None
    power_factor: float | None = None
    voltage_type: str | None = None
    hours_per_day: float | None = None
    watt_hours_per_day: float | None = None
    notes: str | None = None
    created_at: datetime.datetime


def _to_scanned_image_read(s: ScannedImage, session: Session) -> ScannedImageRead:
    voltage_val: float | None = None
    current_val: float | None = None
    wattage_val: float | None = None
    surge_val: float | None = None
    power_factor_val: float | None = None
    voltage_type_val: str | None = None
    hours_per_day_val: float | None = None
    whpd_val: float | None = None
    appliance_model_val: str | None = None

    if getattr(s, "av_id", None):
        av = session.get(ApplianceVoltage, s.av_id) if s.av_id else None
        if av:
            v = session.get(Voltage, av.voltageId) if av.voltageId else None
            a = session.get(Appliance, av.applianceId) if av.applianceId else None
            wattage_val = av.watts
            current_val = av.amps
            whpd_val = av.wattHoursPerDay
            surge_val = av.surgeFactor
            power_factor_val = av.powerFactor
            if v:
                voltage_val = float(v.volts)
                voltage_type_val = "AC" if bool(v.isAC) else "DC"
            if a:
                hours_per_day_val = a.dailyHours
                appliance_model_val = a.model

    return ScannedImageRead(
        id=s.id,
        image_url=f"/api/v1/scanned-images/{s.id}/image",
        av_id=s.av_id,
        appliance_model=appliance_model_val,
        sku=s.sku,
        brand=s.brand,
        voltage=voltage_val,
        current=current_val,
        wattage=wattage_val,
        surge=surge_val,
        power_factor=power_factor_val,
        voltage_type=voltage_type_val,
        hours_per_day=hours_per_day_val,
        watt_hours_per_day=whpd_val,
        notes=s.notes,
        created_at=s.created_at,
    )


class ScannedImagePatch(SQLModel):
    sku: str | None = None
    brand: str | None = None
    notes: str | None = None
    av_id: uuid.UUID | None = None
    appliance_model: str | None = None
    voltage: float | None = None
    voltage_type: str | None = None
    current: float | None = None
    wattage: float | None = None
    surge: float | None = None
    power_factor: float | None = None
    hours_per_day: float | None = None
    watt_hours_per_day: float | None = None


@router.patch("/{scan_id}", response_model=ScannedImageRead)
def update_scanned_image(
    scan_id: uuid.UUID,
    payload: ScannedImagePatch,
    session: Session = Depends(get_session)
) -> ScannedImageRead:

    scan = get_scan_or_404(session, scan_id)
    apply_basic_scan_updates(scan, payload)
    relink_av_if_provided(session, scan, payload)

    if scan.av_id:
        av = get_linked_av_or_422(session, scan)
        update_voltage_reference_if_needed(session, av, payload)
        update_av_numeric_fields(av, payload)
        update_appliance_fields(session, av, payload)
        session.add(av)

    session.add(scan)
    session.commit()
    session.refresh(scan)
    return _to_scanned_image_read(scan, session)

@router.post("/", response_model=ScannedImageRead)
def create_scanned_image(
    payload: ScannedImageCreate,
    session: Session = Depends(get_session)
) -> ScannedImageRead:
    # Prevent duplicates (example: unique on sku if provided)
    statement = select(ScannedImage)
    if payload.sku:
        statement = statement.where(ScannedImage.sku == payload.sku)
    existing = session.exec(statement).first()
    if existing:
        raise HTTPException(status_code=409, detail="Duplicate scanned image")

    scan = ScannedImage(
        image_url=payload.image_url,
        av_id=payload.av_id,
        sku=payload.sku,
        brand=payload.brand,
        notes=payload.notes,
    )
    session.add(scan)
    session.commit()
    session.refresh(scan)
    return _to_scanned_image_read(scan, session)


@router.post("/create-with-image", response_model=ScannedImageRead)
async def create_scanned_image_with_file(
    image: UploadFile = File(...),
    av_id: uuid.UUID | None = Form(default=None),
    sku: str | None = Form(default=None),
    brand: str | None = Form(default=None),
    notes: str | None = Form(default=None),
    session: Session = Depends(get_session),
) -> ScannedImageRead:
    if av_id is None:
        raise HTTPException(status_code=422, detail="av_id is required")
    av = session.get(ApplianceVoltage, av_id)
    if not av:
        raise HTTPException(status_code=422, detail="Invalid av_id")

    if sku:
        existing = session.exec(select(ScannedImage).where(ScannedImage.sku == sku)).first()
        if existing:
            raise HTTPException(status_code=409, detail="Duplicate scanned image")

    content = await image.read()
    mime = image.content_type or "application/octet-stream"
    scan = ScannedImage(
        image_url="/api/v1/scanned-images/__placeholder__",
        av_id=av_id,
        sku=sku,
        brand=brand,
        notes=notes,
        image_data=content,
        image_mime=mime,
    )
    session.add(scan)
    session.commit()
    session.refresh(scan)
    return _to_scanned_image_read(scan, session)


@router.get("/", response_model=list[ScannedImageRead])
def list_scanned_images(session: Session = Depends(get_session)) -> list[ScannedImageRead]:
    scans = session.exec(select(ScannedImage).where(ScannedImage.av_id != None)).all()  # noqa: E711
    return [_to_scanned_image_read(s, session) for s in scans]


@router.delete("/{scan_id}", status_code=204)
def delete_scanned_image(scan_id: uuid.UUID, session: Session = Depends(get_session)) -> None:
    scan = session.get(ScannedImage, scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    session.delete(scan)
    session.commit()
    return None


@router.get("/{scan_id}/image")
def get_scanned_image_bytes(scan_id: uuid.UUID, session: Session = Depends(get_session)) -> Response:
    scan = session.get(ScannedImage, scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Image not found")

    # Lazy backfill: if no image_data but legacy file path exists, load into DB
    if not scan.image_data and scan.image_url and scan.image_url.startswith("/static/uploads/"):
        legacy_path = scan.image_url.lstrip("/")
        if os.path.exists(legacy_path):
            try:
                with open(legacy_path, "rb") as f:
                    content = f.read()
                mime, _ = mimetypes.guess_type(legacy_path)
                scan.image_data = content
                scan.image_mime = mime or "application/octet-stream"
                session.add(scan)
                session.commit()
            except Exception:
                pass

    if not scan.image_data:
        raise HTTPException(status_code=404, detail="Image not found")
    return Response(content=scan.image_data, media_type=scan.image_mime or "application/octet-stream")
