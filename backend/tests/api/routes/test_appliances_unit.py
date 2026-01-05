from app.api.routes.appliances import (
    AppliancePartCreate,
    ReadingPartCreate,
    UploadDataStructuredRequest,
    VoltagePartCreate,
    _process_one,
)


def test__process_one_infers_amps_and_whpd(db):
    payload = UploadDataStructuredRequest(
        voltage=VoltagePartCreate(volts=230, isAC=True),
        appliance=AppliancePartCreate(model="UnitTestModel", dailyHours=2.0),
        reading=ReadingPartCreate(watts=100.0, amps=None, wattHoursPerDay=None),
    )

    result = _process_one(payload, db)

    assert result.appliance.model == "UnitTestModel"
    # amps ≈ 100 / 230 rounded to 3 decimals
    assert abs(result.reading.amps - round(100.0 / 230.0, 3)) < 1e-9
    # whpd inferred from watts * dailyHours
    assert result.reading.wattHoursPerDay == 200.0
    assert result.voltage.volts == 230
    assert result.voltage.isAC is True


def test__process_one_infers_watts(db):
    payload = UploadDataStructuredRequest(
        voltage=VoltagePartCreate(volts=120, isAC=False),
        appliance=AppliancePartCreate(model="UnitTestModel2", dailyHours=1.5),
        reading=ReadingPartCreate(watts=None, amps=0.5, wattHoursPerDay=None),
    )

    result = _process_one(payload, db)

    # watts ≈ V * I rounded to 3 decimals
    assert result.reading.watts == round(120.0 * 0.5, 3)
    assert result.voltage.volts == 120
    assert result.voltage.isAC is False
