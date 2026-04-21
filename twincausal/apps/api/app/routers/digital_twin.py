from pathlib import Path
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException


router = APIRouter(prefix="/digital-twin", tags=["digital-twin"])

ROOT = Path(__file__).resolve().parents[4]
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
CAUSAL_DIR = ROOT / "data" / "synthetic" / "causal_artifacts"
SUMMARY_PATH = ARTIFACT_DIR / "disease_risk_model_summary.json"
PATIENT_RISK_PATH = ARTIFACT_DIR / "patient_disease_risks.csv"
CONTRIBUTOR_PATH = CAUSAL_DIR / "patient_lifestyle_contributors.csv"
SIMULATION_PATH = CAUSAL_DIR / "counterfactual_lifestyle_simulations.csv"


def _ranked_risks(patient: dict[str, Any]) -> list[dict[str, Any]]:
    disease_risks = [
        {
            "disease": column.replace("_risk", ""),
            "risk": float(value),
        }
        for column, value in patient.items()
        if column.endswith("_risk")
    ]
    return sorted(disease_risks, key=lambda item: item["risk"], reverse=True)


def _ranked_contributors(patient: dict[str, Any]) -> list[dict[str, Any]]:
    contribution_items = [
        {
            "name": column,
            "value": float(value),
        }
        for column, value in patient.items()
        if column not in ["patient_id", "site_id"]
    ]
    return sorted(
        contribution_items,
        key=lambda item: abs(item["value"]),
        reverse=True,
    )


def _best_scenario(patient_rows: pd.DataFrame, top_disease: str) -> dict[str, Any] | None:
    if patient_rows.empty:
        return None

    scored_scenarios: list[dict[str, Any]] = []

    for scenario in patient_rows.to_dict(orient="records"):
        delta_items = [
            float(value)
            for column, value in scenario.items()
            if isinstance(value, (int, float)) and column.endswith("_delta")
        ]
        if not delta_items:
            continue

        scenario_name = str(scenario["scenario"])
        top_disease_delta = float(scenario.get(f"{top_disease}_delta", 0.0))
        overall_delta = float(sum(delta_items) / len(delta_items))
        scored_scenarios.append(
            {
                "scenario": scenario_name,
                "overall_delta": overall_delta,
                "top_disease_delta": top_disease_delta,
            }
        )

    if not scored_scenarios:
        return None

    return sorted(
        scored_scenarios,
        key=lambda item: (item["top_disease_delta"], item["overall_delta"]),
    )[0]


def _priority_band(priority_score: float) -> str:
    if priority_score >= 0.75:
        return "high"
    if priority_score >= 0.5:
        return "moderate"
    return "monitor"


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


@router.get("/worklist")
def get_patient_worklist(limit: int = 20) -> dict[str, Any]:
    if not PATIENT_RISK_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Patient disease risk file not found. Run train_risk_model.py first.",
        )

    risks = pd.read_csv(PATIENT_RISK_PATH)
    contributors = (
        pd.read_csv(CONTRIBUTOR_PATH) if CONTRIBUTOR_PATH.exists() else pd.DataFrame()
    )
    simulations = (
        pd.read_csv(SIMULATION_PATH) if SIMULATION_PATH.exists() else pd.DataFrame()
    )

    items: list[dict[str, Any]] = []

    for patient in risks.to_dict(orient="records"):
        ranked_risks = _ranked_risks(patient)
        top_risk = ranked_risks[0] if ranked_risks else {"disease": "unknown", "risk": 0.0}
        second_risk = ranked_risks[1] if len(ranked_risks) > 1 else top_risk

        patient_contributors = contributors[contributors["patient_id"] == patient["patient_id"]]
        ranked_contributors = (
            _ranked_contributors(patient_contributors.iloc[0].to_dict())
            if not patient_contributors.empty
            else []
        )

        patient_scenarios = simulations[simulations["patient_id"] == patient["patient_id"]]
        best_scenario = _best_scenario(patient_scenarios, str(top_risk["disease"]))
        opportunity_score = abs(min(best_scenario["top_disease_delta"], 0.0)) if best_scenario else 0.0

        priority_score = min(
            0.99,
            float(top_risk["risk"]) * 0.75
            + float(second_risk["risk"]) * 0.2
            + opportunity_score * 0.25,
        )

        items.append(
            {
                "patient_id": patient["patient_id"],
                "site_id": patient["site_id"],
                "review_priority": priority_score,
                "priority_band": _priority_band(priority_score),
                "top_disease": top_risk["disease"],
                "top_risk": float(top_risk["risk"]),
                "second_disease": second_risk["disease"],
                "second_risk": float(second_risk["risk"]),
                "top_contributors": ranked_contributors[:3],
                "best_scenario": best_scenario["scenario"] if best_scenario else None,
                "best_case_delta": best_scenario["top_disease_delta"] if best_scenario else None,
                "overall_opportunity_delta": best_scenario["overall_delta"] if best_scenario else None,
            }
        )

    ranked_items = sorted(items, key=lambda item: item["review_priority"], reverse=True)
    return {
        "count": len(ranked_items),
        "items": ranked_items[:limit],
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
    disease_risks = _ranked_risks(patient)

    return {
        "patient_id": patient["patient_id"],
        "site_id": patient["site_id"],
        "ranked_disease_risks": disease_risks,
    }
