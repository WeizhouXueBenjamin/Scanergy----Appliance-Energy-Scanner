from fastapi.testclient import TestClient

from app.core.config import settings


def _create_av_and_scan(client: TestClient, headers: dict):
    # Create ApplianceVoltage via appliances/savedata
    payload_item = {
        "voltage": {"volts": 220, "isAC": True},
        "appliance": {"model": "PatchModel", "dailyHours": 3},
        "reading": {"watts": 90, "amps": 0.41, "wattHoursPerDay": 270},
    }
    r = client.post(f"{settings.API_V1_STR}/appliances/savedata", headers=headers, json=[payload_item])
    assert r.status_code in (200, 201)
    av_id = r.json()[0]["reading"]["avId"]

    # Create scanned image record (URL mode)
    create_payload = {
        "image_url": "/static/uploads/placeholder.jpg",
        "av_id": av_id,
        "sku": "sku-1234",
        "brand": "brand-x",
        "notes": "n/a",
    }
    r2 = client.post(f"{settings.API_V1_STR}/scanned-images/", headers=headers, json=create_payload)
    assert r2.status_code in (200, 201)
    return r2.json()["id"], av_id


def test_patch_scanned_image_updates_fields(client: TestClient, superuser_token_headers):
    scan_id, _ = _create_av_and_scan(client, superuser_token_headers)

    patch_body = {
        "sku": "sku-9999",
        "brand": "brand-y",
        "notes": "updated",
        "wattage": 120.0,
        "current": 0.6,
        "hours_per_day": 4.0,
        "voltage": 230.0,
        "voltage_type": "AC",
    }
    r = client.patch(
        f"{settings.API_V1_STR}/scanned-images/{scan_id}",
        headers=superuser_token_headers,
        json=patch_body,
    )
    assert r.status_code == 200
    updated = r.json()
    assert updated["sku"] == "sku-9999"
    assert updated["brand"] == "brand-y"
    assert updated["voltage"] == 230.0
    assert updated["current"] == 0.6
    assert updated["wattage"] == 120.0
    assert updated["hours_per_day"] == 4.0
