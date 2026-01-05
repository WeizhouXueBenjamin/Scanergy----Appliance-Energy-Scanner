# Helpers to manage scanned image updates, validate/relink AV references, and update numeric fields.
from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import Appliance, ApplianceVoltage, ScannedImage, Voltage


def get_scan_or_404(session: Session, scan_id) -> ScannedImage:
    scan = session.get(ScannedImage, scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    return scan


def apply_basic_scan_updates(scan: ScannedImage, payload) -> None:
    for field in ["sku", "brand", "notes"]:
        val = getattr(payload, field)
        if val is not None:
            setattr(scan, field, val)


def relink_av_if_provided(session: Session, scan: ScannedImage, payload) -> None:
    if getattr(payload, "av_id", None) is None:
        return
    av = session.get(ApplianceVoltage, payload.av_id)
    if not av:
        raise HTTPException(status_code=422, detail="Invalid av_id")
    scan.av_id = payload.av_id


def get_linked_av_or_422(session: Session, scan: ScannedImage) -> ApplianceVoltage:
    av = session.get(ApplianceVoltage, scan.av_id) if scan.av_id else None
    if not av:
        raise HTTPException(status_code=422, detail="Linked ApplianceVoltage not found")
    return av


def update_voltage_reference_if_needed(session: Session, av: ApplianceVoltage, payload) -> None:
    volts_val = getattr(payload, "voltage", None)
    is_ac_val = None
    vtype = getattr(payload, "voltage_type", None)
    if vtype is not None:
        is_ac_val = (vtype or "").upper() == "AC"

    if volts_val is None and is_ac_val is None:
        return

    target_volts = int(round(float(volts_val))) if volts_val is not None else None
    if target_volts is None:
        v_row = session.get(Voltage, av.voltageId) if av.voltageId else None
        target_volts = v_row.volts if v_row else None

    target_is_ac = is_ac_val
    if target_is_ac is None:
        v_row = session.get(Voltage, av.voltageId) if av.voltageId else None
        target_is_ac = v_row.isAC if v_row is not None else True

    if target_volts is None:
        raise HTTPException(status_code=422, detail="voltage is required when changing voltage_type")

    v = session.exec(
        select(Voltage).where(Voltage.volts == target_volts, Voltage.isAC == bool(target_is_ac))
    ).first()
    if not v:
        v = Voltage(volts=target_volts, isAC=bool(target_is_ac))
        session.add(v)
        session.flush()
    av.voltageId = v.voltageId


def update_av_numeric_fields(av: ApplianceVoltage, payload) -> None:
    if getattr(payload, "wattage", None) is not None:
        av.watts = float(payload.wattage)
    if getattr(payload, "current", None) is not None:
        av.amps = float(payload.current)
    if getattr(payload, "watt_hours_per_day", None) is not None:
        av.wattHoursPerDay = float(payload.watt_hours_per_day)
    if getattr(payload, "surge", None) is not None:
        av.surgeFactor = float(payload.surge)
    if getattr(payload, "power_factor", None) is not None:
        av.powerFactor = float(payload.power_factor)


def update_appliance_fields(session: Session, av: ApplianceVoltage, payload) -> None:
    if getattr(payload, "hours_per_day", None) is not None:
        ap = session.get(Appliance, av.applianceId) if av.applianceId else None
        if ap:
            ap.dailyHours = float(payload.hours_per_day)
            session.add(ap)

    if getattr(payload, "appliance_model", None) is not None:
        ap = session.get(Appliance, av.applianceId) if av.applianceId else None
        if ap:
            ap.model = payload.appliance_model
            session.add(ap)
