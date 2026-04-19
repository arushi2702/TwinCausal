from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

from feature_builder import DISEASE_TARGETS, build_digital_twin_snapshot, build_patient_labels


ROOT = Path(__file__).resolve().parents[3]
SYNTHETIC_DIR = ROOT / "data" / "synthetic"
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
MODEL_SUMMARY_PATH = ARTIFACT_DIR / "disease_risk_model_summary.json"
PATIENT_RISK_PATH = ARTIFACT_DIR / "patient_disease_risks.csv"
SNAPSHOT_PATH = ARTIFACT_DIR / "digital_twin_snapshots.csv"


def load_all_sites() -> tuple[pd.DataFrame, pd.DataFrame]:
    snapshots = []
    labels = []

    site_dirs = [
        path
        for path in SYNTHETIC_DIR.iterdir()
        if path.is_dir() and path.name.startswith("site-")
    ]

    for site_dir in sorted(site_dirs):
        snapshot = build_digital_twin_snapshot(site_dir)
        site_labels = build_patient_labels(site_dir)

        snapshot["site_id"] = site_dir.name
        site_labels["site_id"] = site_dir.name

        snapshots.append(snapshot)
        labels.append(site_labels)

    return pd.concat(snapshots, ignore_index=True), pd.concat(labels, ignore_index=True)


def train_models() -> dict[str, object]:
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

    features, labels = load_all_sites()
    merged = features.merge(labels, on=["patient_id", "site_id"], how="inner")

    feature_columns = [
        column
        for column in features.columns
        if column not in ["patient_id", "site_id"]
    ]

    x = merged[feature_columns].fillna(merged[feature_columns].median(numeric_only=True))

    model_summary = {
        "model_type": "random_forest_digital_twin_snapshot",
        "patient_count": int(len(merged)),
        "feature_count": int(len(feature_columns)),
        "targets": {},
    }

    risk_outputs = merged[["patient_id", "site_id"]].copy()

    for disease in DISEASE_TARGETS:
        y = merged[disease].to_numpy()

        if len(np.unique(y)) < 2:
            model_summary["targets"][disease] = {
                "auc": None,
                "positive_rate": float(np.mean(y)),
                "skipped": True,
            }
            risk_outputs[f"{disease}_risk"] = float(np.mean(y))
            continue

        stratify = y if min(np.bincount(y)) >= 2 else None
        x_train, x_test, y_train, y_test = train_test_split(
            x,
            y,
            test_size=0.25,
            random_state=42,
            stratify=stratify,
        )

        model = RandomForestClassifier(
            n_estimators=120,
            max_depth=6,
            min_samples_leaf=4,
            random_state=42,
            class_weight="balanced_subsample",
        )
        model.fit(x_train, y_train)

        test_probabilities = model.predict_proba(x_test)[:, 1]
        all_probabilities = model.predict_proba(x)[:, 1]

        try:
            auc = float(roc_auc_score(y_test, test_probabilities))
        except ValueError:
            auc = None

        top_features = sorted(
            zip(feature_columns, model.feature_importances_),
            key=lambda item: item[1],
            reverse=True,
        )[:8]

        model_summary["targets"][disease] = {
            "auc": round(auc, 4) if auc is not None else None,
            "positive_rate": round(float(np.mean(y)), 4),
            "skipped": False,
            "top_features": [
                {"feature": feature, "importance": round(float(importance), 5)}
                for feature, importance in top_features
            ],
        }

        risk_outputs[f"{disease}_risk"] = np.round(all_probabilities, 4)

    features.to_csv(SNAPSHOT_PATH, index=False)
    MODEL_SUMMARY_PATH.write_text(json.dumps(model_summary, indent=2), encoding="utf-8")
    risk_outputs.to_csv(PATIENT_RISK_PATH, index=False)

    return model_summary


def main() -> None:
    summary = train_models()

    print("Digital twin disease-risk model trained.")
    print(json.dumps(summary, indent=2))
    print(f"Summary written to: {MODEL_SUMMARY_PATH}")
print(f"Patient risk outputs written to: {PATIENT_RISK_PATH}")
print(f"Digital twin snapshots written to: {SNAPSHOT_PATH}")



if __name__ == "__main__":
    main()
