import json
from pathlib import Path
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException


router = APIRouter(prefix="/causal", tags=["causal"])

ROOT = Path(__file__).resolve().parents[4]
CAUSAL_DIR = ROOT / "data" / "synthetic" / "causal_artifacts"
SUMMARY_PATH = CAUSAL_DIR / "lifestyle_causal_summary.json"
CONTRIBUTOR_PATH = CAUSAL_DIR / "patient_lifestyle_contributors.csv"
SIMULATION_PATH = CAUSAL_DIR / "counterfactual_lifestyle_simulations.csv"
SIMULATION_SUMMARY_PATH = CAUSAL_DIR / "counterfactual_simulation_summary.json"
CAUSAL_MODEL_CARD_PATH = CAUSAL_DIR / "causal_model_card.json"


@router.get("/summary")
def get_causal_summary() -> dict[str, Any]:
    if not SUMMARY_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Causal summary not found. Run run_causal_analysis.py first.",
        )

    return json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))


@router.get("/model-card")
def get_causal_model_card() -> dict[str, Any]:
    if not CAUSAL_MODEL_CARD_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Causal model card not found. Run generate_causal_model_card.py first.",
        )

    return json.loads(CAUSAL_MODEL_CARD_PATH.read_text(encoding="utf-8"))


@router.get("/patient-contributors")
def list_patient_contributors(limit: int = 20) -> dict[str, Any]:
    if not CONTRIBUTOR_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Patient contributor file not found. Run run_causal_analysis.py first.",
        )

    contributors = pd.read_csv(CONTRIBUTOR_PATH)
    return {
        "count": int(len(contributors)),
        "items": contributors.head(limit).to_dict(orient="records"),
    }


@router.get("/patient-contributors/{patient_id}")
def get_patient_contributors(patient_id: str) -> dict[str, Any]:
    if not CONTRIBUTOR_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Patient contributor file not found. Run run_causal_analysis.py first.",
        )

    contributors = pd.read_csv(CONTRIBUTOR_PATH)
    patient_rows = contributors[contributors["patient_id"] == patient_id]

    if patient_rows.empty:
        raise HTTPException(status_code=404, detail=f"Patient not found: {patient_id}")

    patient = patient_rows.iloc[0].to_dict()
    contribution_items = [
        {
            "name": column,
            "value": float(value),
        }
        for column, value in patient.items()
        if column not in ["patient_id", "site_id"]
    ]

    contribution_items = sorted(
        contribution_items,
        key=lambda item: abs(item["value"]),
        reverse=True,
    )

    return {
        "patient_id": patient["patient_id"],
        "site_id": patient["site_id"],
        "ranked_lifestyle_contributors": contribution_items[:20],
    }

@router.get("/counterfactual-summary")
def get_counterfactual_summary() -> dict[str, Any]:
    if not SIMULATION_SUMMARY_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Counterfactual simulation summary not found. Run run_counterfactual_simulation.py first.",
        )

    return json.loads(SIMULATION_SUMMARY_PATH.read_text(encoding="utf-8"))


@router.get("/counterfactuals")
def list_counterfactuals(limit: int = 20) -> dict[str, Any]:
    if not SIMULATION_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Counterfactual simulations not found. Run run_counterfactual_simulation.py first.",
        )

    simulations = pd.read_csv(SIMULATION_PATH)
    return {
        "count": int(len(simulations)),
        "items": simulations.head(limit).to_dict(orient="records"),
    }


@router.get("/counterfactuals/{patient_id}")
def get_patient_counterfactuals(patient_id: str) -> dict[str, Any]:
    if not SIMULATION_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Counterfactual simulations not found. Run run_counterfactual_simulation.py first.",
        )

    simulations = pd.read_csv(SIMULATION_PATH)
    patient_rows = simulations[simulations["patient_id"] == patient_id]

    if patient_rows.empty:
        raise HTTPException(status_code=404, detail=f"Patient not found: {patient_id}")

    return {
        "patient_id": patient_id,
        "site_id": patient_rows.iloc[0]["site_id"],
        "scenarios": patient_rows.to_dict(orient="records"),
    }

