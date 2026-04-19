from __future__ import annotations

from pathlib import Path

import pandas as pd


DISEASE_RISK_TARGETS = [
    "type_2_diabetes_risk",
    "hypertension_risk",
    "chronic_kidney_disease_risk",
    "coronary_artery_disease_risk",
    "depression_risk",
    "COPD_risk",
    "obesity_risk",
    "liver_disease_risk",
]

LIFESTYLE_EXPOSURES = [
    "alcohol_units_per_week_mean",
    "exercise_minutes_per_week_mean",
    "sleep_quality_score_mean",
    "diet_quality_score_mean",
    "stress_level_mean",
    "sedentary_hours_per_day_mean",
]

CONFOUNDERS = [
    "age",
    "sex_encoded",
    "bmi_mean",
    "glucose_mean",
    "systolic_bp_mean",
    "cholesterol_total_mean",
]


def build_causal_dataset(snapshot_path: Path, risk_path: Path) -> pd.DataFrame:
    snapshots = pd.read_csv(snapshot_path)
    risks = pd.read_csv(risk_path)

    dataset = snapshots.merge(risks, on=["patient_id", "site_id"], how="inner")

    required_columns = [
        "patient_id",
        "site_id",
        *DISEASE_RISK_TARGETS,
        *LIFESTYLE_EXPOSURES,
        *CONFOUNDERS,
    ]

    missing_columns = [
        column for column in required_columns if column not in dataset.columns
    ]

    if missing_columns:
        raise ValueError(f"Missing required causal columns: {missing_columns}")

    return dataset[required_columns].dropna()
