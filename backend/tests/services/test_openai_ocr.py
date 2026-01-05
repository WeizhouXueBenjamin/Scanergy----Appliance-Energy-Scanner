from unittest.mock import MagicMock, patch

import pytest

from app.services import openai_ocr


def test_process_with_openai_success():
    fake_bytes = b"fake_image_bytes"
    fake_json = '{"power_consumption_pairs": [], "model": null, "surgeFactor": null, "powerFactor": null}'

    fake_response = MagicMock()
    fake_response.output_text = fake_json

    with patch("app.services.openai_ocr.get_openai_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.responses.create.return_value = fake_response
        mock_get_client.return_value = mock_client

        result = openai_ocr.process_with_openai(fake_bytes)
        assert result == fake_json
        mock_client.responses.create.assert_called_once()
        assert "base64" in mock_client.responses.create.call_args[1]["input"][0]["content"][1]["image_url"]

def test_process_with_openai_none_response():
    fake_bytes = b"fake_image_bytes"
    with patch("app.services.openai_ocr.get_openai_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.responses.create.return_value = None
        mock_get_client.return_value = mock_client

        with pytest.raises(ValueError, match="OpenAI API returned None response"):
            openai_ocr.process_with_openai(fake_bytes)

def test_process_with_openai_missing_output_text():
    fake_bytes = b"fake_image_bytes"
    fake_response = MagicMock()
    fake_response.output_text = None

    with patch("app.services.openai_ocr.get_openai_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.responses.create.return_value = fake_response
        mock_get_client.return_value = mock_client

        with pytest.raises(ValueError, match="OpenAI API response missing output_text"):
            openai_ocr.process_with_openai(fake_bytes)

def test_process_with_openai_exception():
    fake_bytes = b"fake_image_bytes"
    with patch("app.services.openai_ocr.get_openai_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.responses.create.side_effect = Exception("API error")
        mock_get_client.return_value = mock_client

        with pytest.raises(ValueError, match="OpenAI API call failed: API error"):
            openai_ocr.process_with_openai(fake_bytes)
