# Helpers for normalizing voltages, inferring readings, and linking/creating appliance–voltage records.
from fastapi import HTTPException
from sqlmodel import Session, select

from app.models import Appliance, ApplianceVoltage, Voltage


def normalize_voltage_part(voltage_part) -> tuple[int, bool]:
    raw_v = (
        voltage_part.volts
        if voltage_part.volts is not None
        else (voltage_part.volt if voltage_part.volt is not None else voltage_part.voltage)
    )
    if raw_v is None:
        raise HTTPException(status_code=422, detail="voltage.volts is required")
    v_value = int(round(float(raw_v)))
    return v_value, voltage_part.isAC


def infer_readings_for_payload(
    reading, v_value: int, daily_hours: float | None
) -> tuple[float | None, float | None, float | None, list[str]]:
    watts, _v_num, amps, inferred = _infer_missing(
        reading.watts,
        float(v_value),
        reading.amps,
    )
    whpd = reading.wattHoursPerDay
    if whpd is None and watts is not None and daily_hours is not None:
        whpd = round(watts * daily_hours, 3)
    return watts, amps, whpd, inferred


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


def select_or_create_voltage(session: Session, v_value: int, is_ac: bool) -> Voltage:
    voltage = session.exec(
        select(Voltage).where(Voltage.volts == v_value, Voltage.isAC == is_ac)
    ).first()
    if not voltage:
        voltage = Voltage(volts=v_value, isAC=is_ac)
        session.add(voltage)
        session.flush()
    return voltage


def select_or_create_appliance(
    session: Session, model_val: str | None, hours_val: float | None
) -> Appliance:
    if model_val is None and hours_val is None:
        appliance = session.exec(
            select(Appliance).where((Appliance.model == None), (Appliance.dailyHours == None))  # noqa: E711
        ).first()
    elif model_val is None:
        appliance = session.exec(
            select(Appliance).where((Appliance.model == None), Appliance.dailyHours == hours_val)  # noqa: E711
        ).first()
    elif hours_val is None:
        appliance = session.exec(
            select(Appliance).where(Appliance.model == model_val, (Appliance.dailyHours == None))  # noqa: E711
        ).first()
    else:
        appliance = session.exec(
            select(Appliance).where(Appliance.model == model_val, Appliance.dailyHours == hours_val)
        ).first()
    if not appliance:
        appliance = Appliance(model=model_val, dailyHours=hours_val)
        session.add(appliance)
        session.flush()
    return appliance


def link_or_update_appliance_voltage(
    session: Session,
    appliance: Appliance,
    voltage: Voltage,
    watts: float | None,
    amps: float | None,
    whpd: float | None,
    surge_factor: float | None,
    power_factor: float | None,
) -> ApplianceVoltage:
    link = session.exec(
        select(ApplianceVoltage).where(
            ApplianceVoltage.applianceId == appliance.applianceId,
            ApplianceVoltage.voltageId == voltage.voltageId,
        )
    ).first()
    if not link:
        if watts is None or amps is None or whpd is None:
            raise HTTPException(status_code=400, detail="watts, amps, and wattHoursPerDay are required or inferrable for new link")
        link = ApplianceVoltage(
            applianceId=appliance.applianceId,
            voltageId=voltage.voltageId,
            watts=watts,
            amps=amps,
            wattHoursPerDay=whpd,
            surgeFactor=surge_factor,
            powerFactor=power_factor,
        )
        session.add(link)
        session.flush()
    else:
        if watts is not None:
            link.watts = watts
        if amps is not None:
            link.amps = amps
        if whpd is not None:
            link.wattHoursPerDay = whpd
        if surge_factor is not None:
            link.surgeFactor = surge_factor
        if power_factor is not None:
            link.powerFactor = power_factor
        session.add(link)
        session.flush()
    return link
