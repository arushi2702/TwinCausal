from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd


OBSERVATION_FEATURES = [
    "heart_rate",
    "systolic_bp",
    "diastolic_bp",
    "glucose",
    "hba1c",
    "cholesterol_total",
    "weight",
    "bmi",
    "stress_score",
]

LIFESTYLE_FEATURES = [
    "alcohol_units_per_week",
    "exercise_minutes_per_week",
    "sleep_quality_score",
    "diet_quality_score",
    "stress_level",
    "sedentary_hours_per_day",
]

DISEASE_TARGETS = [
    "type_2_diabetes",
    "hypertension",
    "chronic_kidney_disease",
    "coronary_artery_disease",
    "depression",
    "COPD",
    "obesity",
    "liver_disease",
]

SEQUENCE_FEATURES = OBSERVATION_FEATURES + LIFESTYLE_FEATURES


def load_site_tables(site_dir: Path) -> dict[str, pd.DataFrame]:
    return {
        "patients": pd.read_csv(site_dir / "patients.csv"),
        "observations": pd.read_csv(site_dir / "observations.csv"),
        "lifestyle": pd.read_csv(site_dir / "lifestyle_factors.csv"),
        "diagnoses": pd.read_csv(site_dir / "diagnoses.csv"),
    }


def build_monthly_patient_panel(site_dir: Path) -> pd.DataFrame:
    tables = load_site_tables(site_dir)
    patients = tables["patients"]
    observations = tables["observations"]
    lifestyle = tables["lifestyle"]

    observation_panel = observations.pivot_table(
        index=["patient_id", "timestamp"],
        columns="variable_name",
        values="value",
        aggfunc="mean",
    )

    lifestyle_numeric = lifestyle[
        lifestyle["factor_name"].isin(LIFESTYLE_FEATURES)
    ].copy()
    lifestyle_numeric["value"] = pd.to_numeric(
        lifestyle_numeric["value"], errors="coerce"
    )

    lifestyle_panel = lifestyle_numeric.pivot_table(
        index=["patient_id", "timestamp"],
        columns="factor_name",
        values="value",
        aggfunc="mean",
    )

    panel = observation_panel.join(lifestyle_panel, how="outer").reset_index()
    panel["timestamp"] = pd.to_datetime(panel["timestamp"])
    panel["month_index"] = panel.groupby("patient_id")["timestamp"].rank(
        method="dense"
    ).astype(int) - 1

    patient_features = patients[["patient_id", "birth_year", "sex"]].copy()
    patient_features["age"] = 2026 - patient_features["birth_year"]
    patient_features["sex_encoded"] = patient_features["sex"].map(
        {"female": 0, "male": 1}
    ).fillna(0.5)

    panel = panel.merge(
        patient_features[["patient_id", "age", "sex_encoded"]],
        on="patient_id",
        how="left",
    )

    for feature in SEQUENCE_FEATURES:
        if feature not in panel.columns:
            panel[feature] = np.nan

    panel = panel.sort_values(["patient_id", "timestamp"])
    panel[SEQUENCE_FEATURES] = panel.groupby("patient_id")[SEQUENCE_FEATURES].ffill()
    panel[SEQUENCE_FEATURES] = panel.groupby("patient_id")[SEQUENCE_FEATURES].bfill()
    panel[SEQUENCE_FEATURES] = panel[SEQUENCE_FEATURES].fillna(
        panel[SEQUENCE_FEATURES].median(numeric_only=True)
    )

    return panel[["patient_id", "timestamp", "month_index", "age", "sex_encoded"] + SEQUENCE_FEATURES]


def build_patient_labels(site_dir: Path) -> pd.DataFrame:
    tables = load_site_tables(site_dir)
    patients = tables["patients"]
    diagnoses = tables["diagnoses"]

    labels = pd.DataFrame(0, index=patients["patient_id"], columns=DISEASE_TARGETS)

    for diagnosis in diagnoses.itertuples(index=False):
        if diagnosis.diagnosis_name in labels.columns:
            labels.loc[diagnosis.patient_id, diagnosis.diagnosis_name] = 1

    labels.index.name = "patient_id"
    return labels.reset_index()


def build_digital_twin_snapshot(site_dir: Path) -> pd.DataFrame:
    panel = build_monthly_patient_panel(site_dir)

    first_values = panel.groupby("patient_id")[SEQUENCE_FEATURES].first()
    last_values = panel.groupby("patient_id")[SEQUENCE_FEATURES].last()
    mean_values = panel.groupby("patient_id")[SEQUENCE_FEATURES].mean()

    slopes = []
    for patient_id, patient_panel in panel.groupby("patient_id"):
        slope_row = {"patient_id": patient_id}

        for feature in SEQUENCE_FEATURES:
            x = patient_panel["month_index"].to_numpy()
            y = patient_panel[feature].to_numpy()

            if len(np.unique(x)) < 2:
                slope = 0.0
            else:
                slope = float(np.polyfit(x, y, 1)[0])

            slope_row[f"{feature}_slope"] = slope

        slopes.append(slope_row)

    slope_values = pd.DataFrame(slopes).set_index("patient_id")

    snapshot = mean_values.add_suffix("_mean")
    snapshot = snapshot.join(last_values.add_suffix("_last"))
    snapshot = snapshot.join(first_values.add_suffix("_first"))
    snapshot = snapshot.join(slope_values)

    demographics = panel.groupby("patient_id")[["age", "sex_encoded"]].first()
    snapshot = demographics.join(snapshot)
    snapshot = snapshot.reset_index()

    return snapshot
