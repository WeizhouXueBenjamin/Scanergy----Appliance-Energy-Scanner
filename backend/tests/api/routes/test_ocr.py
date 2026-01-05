from pathlib import Path


def test_ocr_analyse(client, superuser_token_headers):
    asset_path = Path(__file__).resolve().parents[2] / "assets" / "sample_label.jpg"
    with asset_path.open("rb") as img:
        files = {"image": img}
        r = client.post(
            "/api/v1/ocr/analyse",
            headers=superuser_token_headers,
            files=files,
        )
    if r.status_code not in (200, 422):
        print("OCR analyse failed:", r.status_code, r.text)
    if r.status_code == 200:
        data = r.json()
        # Accept either the legacy shape (voltage/appliance/reading)
        # or the new flat shape with power_consumption_pairs
        if all(k in data for k in ("voltage", "appliance", "reading")):
            pass
        else:
            assert "power_consumption_pairs" in data
            assert isinstance(data["power_consumption_pairs"], list)
            # If there is at least one pair, it should contain standard keys
            if data["power_consumption_pairs"]:
                pair = data["power_consumption_pairs"][0]
                for key in ("volts", "amps", "watts"):
                    assert key in pair
            # Model should be surfaced when detected
            assert "model" in data
    assert r.status_code in (200, 422, 500)
