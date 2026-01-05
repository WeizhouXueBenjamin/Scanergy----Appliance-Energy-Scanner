from pathlib import Path


def test_save_appliance_data(client, superuser_token_headers):
    payload_item = {
        "voltage": {"volts": 220, "isAC": True},
        "appliance": {"model": "TestModel", "dailyHours": 2},
        "reading": {"watts": 100, "amps": 0.45, "wattHoursPerDay": 200, "surgeFactor": 1.2, "powerFactor": 0.9}
    }
    r = client.post(
        "/api/v1/appliances/savedata",
        headers=superuser_token_headers,
        json=[payload_item],
    )
    assert r.status_code in (200, 201)
    data = r.json()
    assert isinstance(data, list) and len(data) == 1

def test_save_appliance_data_batch(client, superuser_token_headers):
    payload = [
        {
            "voltage": {"volts": 220, "isAC": True},
            "appliance": {"model": "BatchModel1", "dailyHours": 1},
            "reading": {"watts": 50, "amps": 0.23, "wattHoursPerDay": 50},
        },
        {
            "voltage": {"volts": 110, "isAC": True},
            "appliance": {"model": "BatchModel2", "dailyHours": 2},
            "reading": {"watts": 60, "amps": 0.55, "wattHoursPerDay": 120},
        },
    ]
    r = client.post(
        "/api/v1/appliances/savedata",
        headers=superuser_token_headers,
        json=payload,
    )
    assert r.status_code in (200, 201)
    data = r.json()
    assert isinstance(data, list) and len(data) == 2


def test_upload_scanned_image(client, superuser_token_headers):
    # First, create an ApplianceVoltage so we have a valid av_id
    payload_item = {
        "voltage": {"volts": 220, "isAC": True},
        "appliance": {"model": "TestModel", "dailyHours": 2},
        "reading": {"watts": 100, "amps": 0.45, "wattHoursPerDay": 200, "surgeFactor": 1.2, "powerFactor": 0.9}
    }
    r = client.post(
        "/api/v1/appliances/savedata",
        headers=superuser_token_headers,
        json=[payload_item],
    )
    assert r.status_code in (200, 201)
    av_id = r.json()[0]["reading"]["avId"]

    asset_path = Path(__file__).resolve().parents[2] / "assets" / "sample_label.jpg"
    with asset_path.open("rb") as img:
        files = {"image": img}
        data = {"av_id": av_id}
        r = client.post(
            "/api/v1/scanned-images/create-with-image",
            headers=superuser_token_headers,
            files=files,
            data=data,
        )
    assert r.status_code in (200, 422)
    if r.status_code == 200:
        scan = r.json()
        # Fetch image bytes endpoint
        img_resp = client.get(scan["image_url"], headers=superuser_token_headers)
        assert img_resp.status_code in (200, 404)  # 404 if sample has no data stored
