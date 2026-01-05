#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

# Preflight: ensure deps are installed, prefer uv when available
if command -v uv >/dev/null 2>&1; then
	echo "[preflight] syncing deps with uv (incl dev)" >&2
	UV_LINK_MODE=copy uv sync --dev || {
		echo "[preflight] uv sync failed; falling back to pip/.venv" >&2
		USE_UV=0
	}
	UV_RUN="uv run"
else
	echo "[preflight] ensuring .venv with pip deps" >&2
	if [ ! -d .venv ]; then
		python -m venv .venv
	fi
	. .venv/bin/activate
	python -m pip install --upgrade pip
	# install project and test tooling
	python -m pip install -e .
	python -m pip install "pytest>=7.4,<8" "coverage>=7.4,<8"
	UV_RUN="python"
fi

if [ "${USE_UV:-1}" = "1" ] && command -v uv >/dev/null 2>&1; then
	uv run -m coverage run --source=app -m pytest
	uv run -m coverage report --show-missing
	uv run -m coverage html --title "${@-coverage}"
else
	python -m coverage run --source=app -m pytest
	python -m coverage report --show-missing
	python -m coverage html --title "${@-coverage}"
fi
