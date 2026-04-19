import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException


router = APIRouter(prefix="/evaluation", tags=["evaluation"])

ROOT = Path(__file__).resolve().parents[4]
EVALUATION_DIR = ROOT / "data" / "synthetic" / "evaluation_artifacts"
MODEL_CARD_PATH = EVALUATION_DIR / "model_card.json"


@router.get("/model-card")
def get_model_card() -> dict[str, Any]:
    if not MODEL_CARD_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Model card not found. Run generate_model_card.py first.",
        )

    return json.loads(MODEL_CARD_PATH.read_text(encoding="utf-8"))
