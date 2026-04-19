from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import SGDClassifier
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.preprocessing import StandardScaler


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

FEATURE_COLUMNS = OBSERVATION_FEATURES + LIFESTYLE_FEATURES


def load_site_features(site_dir: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    patients = pd.read_csv(site_dir / "patients.csv")
    observations = pd.read_csv(site_dir / "observations.csv")
    lifestyle = pd.read_csv(site_dir / "lifestyle_factors.csv")
    diagnoses = pd.read_csv(site_dir / "diagnoses.csv")

    observation_features = observations.pivot_table(
        index="patient_id",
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

    lifestyle_features = lifestyle_numeric.pivot_table(
        index="patient_id",
        columns="factor_name",
        values="value",
        aggfunc="mean",
    )

    features = patients.set_index("patient_id")[["birth_year"]].copy()
    features["age"] = 2026 - features["birth_year"]
    features = features.drop(columns=["birth_year"])
    features = features.join(observation_features, how="left")
    features = features.join(lifestyle_features, how="left")

    for column in FEATURE_COLUMNS:
        if column not in features.columns:
            features[column] = np.nan

    features = features[["age"] + FEATURE_COLUMNS]
    features = features.fillna(features.median(numeric_only=True))

    labels = pd.DataFrame(0, index=features.index, columns=DISEASE_TARGETS)

    for diagnosis in diagnoses.itertuples(index=False):
        if diagnosis.diagnosis_name in labels.columns:
            labels.loc[diagnosis.patient_id, diagnosis.diagnosis_name] = 1

    return features, labels


def train_site_model(site_dir: Path) -> dict[str, object]:
    features, labels = load_site_features(site_dir)

    scaler = StandardScaler()
    x = scaler.fit_transform(features)

    metrics = {}
    models = {}

    for disease in DISEASE_TARGETS:
        y = labels[disease].to_numpy()

        if len(np.unique(y)) < 2:
            metrics[disease] = {
                "auc": None,
                "log_loss": None,
                "positive_rate": float(np.mean(y)),
                "skipped": True,
            }
            continue

        model = SGDClassifier(
            loss="log_loss",
            penalty="l2",
            alpha=0.0005,
            max_iter=1000,
            random_state=42,
        )
        model.fit(x, y)

        probabilities = model.predict_proba(x)[:, 1]

        try:
            auc = float(roc_auc_score(y, probabilities))
        except ValueError:
            auc = None

        metrics[disease] = {
            "auc": auc,
            "log_loss": float(log_loss(y, probabilities)),
            "positive_rate": float(np.mean(y)),
            "skipped": False,
        }
        models[disease] = {
            "coef": model.coef_[0].tolist(),
            "intercept": model.intercept_.tolist(),
        }

    return {
        "site_id": site_dir.name,
        "patient_count": int(len(features)),
        "feature_columns": ["age"] + FEATURE_COLUMNS,
        "metrics": metrics,
        "models": models,
    }


def summarize_model_update(update: dict[str, object]) -> dict[str, object]:
    metrics = update["metrics"]
    trained = [
        disease
        for disease, disease_metrics in metrics.items()
        if not disease_metrics["skipped"]
    ]

    auc_values = [
        disease_metrics["auc"]
        for disease_metrics in metrics.values()
        if disease_metrics["auc"] is not None
    ]

    return {
        "site_id": update["site_id"],
        "patient_count": update["patient_count"],
        "trained_targets": len(trained),
        "mean_auc": round(float(np.mean(auc_values)), 4) if auc_values else None,
    }
