# API routes to save structured appliance/voltage data, inferring readings and linking records.
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.core.db import get_session
from app.models import Appliance, ApplianceVoltage, Voltage
from app.services.appliances_service import (
    normalize_voltage_part,
    infer_readings_for_payload,
    select_or_create_voltage,
    select_or_create_appliance,
    link_or_update_appliance_voltage,
)

router = APIRouter(prefix="/appliances", tags=["appliance-labels"])

# ---------------- Helpers ---------------- #

def _infer_missing(p: float | None, v: float | None, i: float | None) -> tuple[float | None, float | None, float | None, list[str]]:
    inferred: list[str] = []
    if p is None and v is not None and i is not None:
        p = round(v * i, 3)
        inferred.append("watts")
    elif v is None and p is not None and i is not None and i != 0:
        v = round(p / i, 3)
        inferred.append("voltage")
    elif i is None and p is not None and v is not None and v != 0:
        i = round(p / v, 3)
        inferred.append("amps")
    return p, v, i, inferred

# ---------------- DTOs ---------------- #

class VoltagePartCreate(BaseModel):
    volts: float | None = None
    volt: float | None = None
    voltage: float | None = None
    isAC: bool


class AppliancePartCreate(BaseModel):
    model: str | None = None
    dailyHours: float | None = None


class ReadingPartCreate(BaseModel):
    watts: float | None = None
    amps: float | None = None
    wattHoursPerDay: float | None = None
    surgeFactor: float | None = None
    powerFactor: float | None = None


class UploadDataStructuredRequest(BaseModel):
    voltage: VoltagePartCreate
    appliance: AppliancePartCreate
    reading: ReadingPartCreate
    inferred: list[str] | None = None
    message: str | None = None


class VoltagePart(BaseModel):
    voltageId: uuid.UUID
    volts: int
    isAC: bool


class AppliancePart(BaseModel):
    applianceId: uuid.UUID
    model: str | None = None
    dailyHours: float | None = None


class ReadingPart(BaseModel):
    avId: uuid.UUID
    watts: float
    amps: float
    wattHoursPerDay: float
    surgeFactor: float | None = None
    powerFactor: float | None = None


class UploadDataStructuredResponse(BaseModel):
    voltage: VoltagePart
    appliance: AppliancePart
    reading: ReadingPart

def _process_one(payload: UploadDataStructuredRequest, session: Session) -> UploadDataStructuredResponse:
    v_value, is_ac = normalize_voltage_part(payload.voltage)
    watts, amps, whpd, _inferred = infer_readings_for_payload(
        payload.reading, v_value, payload.appliance.dailyHours
    )

    voltage = select_or_create_voltage(session, v_value, is_ac)
    appliance = select_or_create_appliance(session, payload.appliance.model, payload.appliance.dailyHours)
    link = link_or_update_appliance_voltage(
        session,
        appliance,
        voltage,
        watts,
        amps,
        whpd,
        payload.reading.surgeFactor,
        payload.reading.powerFactor,
    )

    return UploadDataStructuredResponse(
        voltage=VoltagePart(
            voltageId=voltage.voltageId,
            volts=voltage.volts,
            isAC=voltage.isAC,
        ),
        appliance=AppliancePart(
            applianceId=appliance.applianceId,
            model=appliance.model,
            dailyHours=appliance.dailyHours,
        ),
        reading=ReadingPart(
            avId=link.avId,
            watts=link.watts,
            amps=link.amps,
            wattHoursPerDay=link.wattHoursPerDay,
            surgeFactor=link.surgeFactor,
            powerFactor=link.powerFactor,
        ),
    )

@router.post(
    "/savedata",
    response_model=list[UploadDataStructuredResponse],
)

def savedata(
    payload: list[UploadDataStructuredRequest],
    session: Session = Depends(get_session),
) -> list[UploadDataStructuredResponse]:
    try:
        if not payload:
            raise HTTPException(status_code=422, detail="Empty list provided")
        with session.begin():
            results: list[UploadDataStructuredResponse] = []
            for item in payload:
                results.append(_process_one(item, session))
            return results
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save data: {str(e)}")
