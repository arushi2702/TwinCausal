import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException


router = APIRouter(prefix="/federation", tags=["federation"])

ROOT = Path(__file__).resolve().parents[4]
SUMMARY_PATH = (
    ROOT
    / "data"
    / "synthetic"
    / "federated_updates"
    / "federated_simulation_summary.json"
)
HISTORY_PATH = (
    ROOT
    / "data"
    / "synthetic"
    / "federated_updates"
    / "federated_training_history.json"
)


@router.get("/summary")
def get_federated_summary() -> dict[str, Any]:
    if not SUMMARY_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Federated simulation summary not found. Run run_federated_simulation.py first.",
        )

    return json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))


@router.get("/history")
def get_federated_history() -> dict[str, Any]:
    if not HISTORY_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Federated training history not found. Run run_federated_simulation.py first.",
        )

    return json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
