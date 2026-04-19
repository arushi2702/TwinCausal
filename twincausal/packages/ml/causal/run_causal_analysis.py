from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance

from causal_dataset import (
    CONFOUNDERS,
    DISEASE_RISK_TARGETS,
    LIFESTYLE_EXPOSURES,
    build_causal_dataset,
)


ROOT = Path(__file__).resolve().parents[3]
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
CAUSAL_DIR = ROOT / "data" / "synthetic" / "causal_artifacts"

SNAPSHOT_PATH = ARTIFACT_DIR / "digital_twin_snapshots.csv"
RISK_PATH = ARTIFACT_DIR / "patient_disease_risks.csv"
CAUSAL_SUMMARY_PATH = CAUSAL_DIR / "lifestyle_causal_summary.json"
CONTRIBUTOR_PATH = CAUSAL_DIR / "patient_lifestyle_contributors.csv"


def estimate_lifestyle_contributors(dataset: pd.DataFrame) -> dict[str, object]:
    summary: dict[str, object] = {
        "method": "confounder_adjusted_permutation_importance",
        "targets": {},
    }

    contributor_rows = dataset[["patient_id", "site_id"]].copy()

    feature_columns = LIFESTYLE_EXPOSURES + CONFOUNDERS

    for target in DISEASE_RISK_TARGETS:
        x = dataset[feature_columns]
        y = dataset[target]

        model = RandomForestRegressor(
            n_estimators=150,
            max_depth=6,
            min_samples_leaf=5,
            random_state=42,
        )
        model.fit(x, y)

        importances = permutation_importance(
            model,
            x,
            y,
            n_repeats=8,
            random_state=42,
        )

        lifestyle_scores = []
        for feature, importance_mean, importance_std in zip(
            feature_columns,
            importances.importances_mean,
            importances.importances_std,
        ):
            if feature in LIFESTYLE_EXPOSURES:
                lifestyle_scores.append(
                    {
                        "factor": feature.replace("_mean", ""),
                        "effect_score": round(float(importance_mean), 6),
                        "uncertainty": round(float(importance_std), 6),
                    }
                )

        lifestyle_scores = sorted(
            lifestyle_scores,
            key=lambda item: abs(item["effect_score"]),
            reverse=True,
        )

        summary["targets"][target.replace("_risk", "")] = {
            "top_lifestyle_contributors": lifestyle_scores,
        }

        patient_predictions = model.predict(x)
        residual_risk = y - patient_predictions

        for factor in LIFESTYLE_EXPOSURES:
            centered_factor = dataset[factor] - dataset[factor].mean()
            factor_name = factor.replace("_mean", "")
            contributor_rows[f"{target.replace('_risk', '')}_{factor_name}_contribution"] = np.round(
                centered_factor * model.feature_importances_[feature_columns.index(factor)]
                + residual_risk * 0.05,
                6,
            )

    return {
        "summary": summary,
        "contributors": contributor_rows,
    }


def main() -> None:
    CAUSAL_DIR.mkdir(parents=True, exist_ok=True)

    dataset = build_causal_dataset(SNAPSHOT_PATH, RISK_PATH)
    result = estimate_lifestyle_contributors(dataset)

    CAUSAL_SUMMARY_PATH.write_text(
        json.dumps(result["summary"], indent=2),
        encoding="utf-8",
    )
    result["contributors"].to_csv(CONTRIBUTOR_PATH, index=False)

    print("Lifestyle causal analysis complete.")
    print(json.dumps(result["summary"], indent=2))
    print(f"Causal summary written to: {CAUSAL_SUMMARY_PATH}")
    print(f"Patient contributors written to: {CONTRIBUTOR_PATH}")


if __name__ == "__main__":
    main()
