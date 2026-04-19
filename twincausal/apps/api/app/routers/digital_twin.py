from pathlib import Path
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException


router = APIRouter(prefix="/digital-twin", tags=["digital-twin"])

ROOT = Path(__file__).resolve().parents[4]
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
SUMMARY_PATH = ARTIFACT_DIR / "disease_risk_model_summary.json"
PATIENT_RISK_PATH = ARTIFACT_DIR / "patient_disease_risks.csv"


@router.get("/model-summary")
def get_model_summary() -> dict[str, Any]:
    if not SUMMARY_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Digital twin model summary not found. Run train_risk_model.py first.",
        )

    return pd.read_json(SUMMARY_PATH).to_dict()


@router.get("/patient-risks")
def list_patient_risks(limit: int = 20) -> dict[str, Any]:
    if not PATIENT_RISK_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Patient disease risk file not found. Run train_risk_model.py first.",
        )

    risks = pd.read_csv(PATIENT_RISK_PATH)
    return {
        "count": int(len(risks)),
        "items": risks.head(limit).to_dict(orient="records"),
    }


@router.get("/patient-risks/{patient_id}")
def get_patient_risk(patient_id: str) -> dict[str, Any]:
    if not PATIENT_RISK_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Patient disease risk file not found. Run train_risk_model.py first.",
        )

    risks = pd.read_csv(PATIENT_RISK_PATH)
    patient_rows = risks[risks["patient_id"] == patient_id]

    if patient_rows.empty:
        raise HTTPException(status_code=404, detail=f"Patient not found: {patient_id}")

    patient = patient_rows.iloc[0].to_dict()
    disease_risks = [
        {
            "disease": column.replace("_risk", ""),
            "risk": float(value),
        }
        for column, value in patient.items()
        if column.endswith("_risk")
    ]

    disease_risks = sorted(
        disease_risks, key=lambda item: item["risk"], reverse=True
    )

    return {
        "patient_id": patient["patient_id"],
        "site_id": patient["site_id"],
        "ranked_disease_risks": disease_risks,
    }
