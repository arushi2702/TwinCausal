from __future__ import annotations

import json
from pathlib import Path

import numpy as np


ROOT = Path(__file__).resolve().parents[3]
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
EVALUATION_DIR = ROOT / "data" / "synthetic" / "evaluation_artifacts"

MODEL_SUMMARY_PATH = ARTIFACT_DIR / "disease_risk_model_summary.json"
MODEL_CARD_PATH = EVALUATION_DIR / "model_card.json"


def quality_band(auc: float | None) -> str:
    if auc is None:
        return "not_evaluated"
    if auc >= 0.8:
        return "strong"
    if auc >= 0.7:
        return "promising"
    if auc >= 0.6:
        return "experimental"
    return "weak_needs_work"


def main() -> None:
    if not MODEL_SUMMARY_PATH.exists():
        raise FileNotFoundError(
            f"Model summary not found. Run train_risk_model.py first: {MODEL_SUMMARY_PATH}"
        )

    EVALUATION_DIR.mkdir(parents=True, exist_ok=True)

    summary = json.loads(MODEL_SUMMARY_PATH.read_text(encoding="utf-8"))
    target_cards = []

    auc_values = []
    for disease, metrics in summary["targets"].items():
        auc = metrics.get("auc")
        if auc is not None:
            auc_values.append(float(auc))

        target_cards.append(
            {
                "disease": disease,
                "auc": auc,
                "positive_rate": metrics.get("positive_rate"),
                "quality_band": quality_band(auc),
                "top_features": metrics.get("top_features", []),
                "interpretation": (
                    "Synthetic holdout signal only; useful for prototype comparison, "
                    "not clinical validation."
                ),
            }
        )

    model_card = {
        "name": "TwinCausal Digital Twin Disease-Risk Model",
        "model_type": summary["model_type"],
        "data_type": "synthetic_multi_site_time_series",
        "patient_count": summary["patient_count"],
        "feature_count": summary["feature_count"],
        "target_count": len(target_cards),
        "mean_auc": round(float(np.mean(auc_values)), 4) if auc_values else None,
        "min_auc": round(float(np.min(auc_values)), 4) if auc_values else None,
        "max_auc": round(float(np.max(auc_values)), 4) if auc_values else None,
        "intended_use": (
            "Research prototype for demonstrating federated digital twin disease-risk "
            "ranking and downstream lifestyle counterfactual simulation."
        ),
        "not_intended_for": [
            "Clinical diagnosis",
            "Treatment recommendation",
            "Emergency triage",
            "Patient-facing medical advice",
        ],
        "evaluation_notes": [
            "AUC values are computed on synthetic data holdout splits.",
            "Synthetic labels are generated from simplified risk equations.",
            "Low-prevalence targets can show unstable AUC and should be discussed honestly.",
            "The model is designed to support a technical demo, not medical deployment.",
        ],
        "targets": target_cards,
    }

    MODEL_CARD_PATH.write_text(json.dumps(model_card, indent=2), encoding="utf-8")

    print("Model card generated.")
    print(json.dumps(model_card, indent=2))
    print(f"Model card written to: {MODEL_CARD_PATH}")


if __name__ == "__main__":
    main()
