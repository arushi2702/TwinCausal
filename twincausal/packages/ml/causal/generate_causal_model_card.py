from __future__ import annotations

import json
from pathlib import Path

import numpy as np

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
CAUSAL_MODEL_CARD_PATH = CAUSAL_DIR / "causal_model_card.json"


def labelize(value: str) -> str:
    return value.replace("_mean", "").replace("_risk", "")


def build_adjusted_lookup(summary: dict[str, object]) -> dict[tuple[str, str], float]:
    lookup: dict[tuple[str, str], float] = {}

    for target, payload in summary["targets"].items():
        for contributor in payload["top_lifestyle_contributors"]:
            lookup[(target, contributor["factor"])] = contributor["effect_score"]

    return lookup


def build_adjusted_vs_unadjusted(
    dataset, summary: dict[str, object]
) -> list[dict[str, object]]:
    adjusted_lookup = build_adjusted_lookup(summary)
    comparisons = []

    for target in DISEASE_RISK_TARGETS:
        target_name = labelize(target)

        for exposure in LIFESTYLE_EXPOSURES:
            exposure_name = labelize(exposure)
            correlation = dataset[[exposure, target]].corr().iloc[0, 1]

            if np.isnan(correlation):
                correlation = 0.0

            unadjusted_proxy = float(correlation) * 0.015
            adjusted_score = adjusted_lookup.get((target_name, exposure_name), 0.0)

            comparisons.append(
                {
                    "target": target_name,
                    "exposure": exposure_name,
                    "unadjusted_proxy": round(float(unadjusted_proxy), 6),
                    "adjusted_score": round(float(adjusted_score), 6),
                    "absolute_shift": round(
                        float(abs(adjusted_score - unadjusted_proxy)), 6
                    ),
                }
            )

    comparisons.sort(key=lambda item: item["absolute_shift"], reverse=True)
    return comparisons[:16]


def main() -> None:
    if not CAUSAL_SUMMARY_PATH.exists():
        raise FileNotFoundError(
            f"Causal summary not found. Run run_causal_analysis.py first: {CAUSAL_SUMMARY_PATH}"
        )

    CAUSAL_DIR.mkdir(parents=True, exist_ok=True)

    summary = json.loads(CAUSAL_SUMMARY_PATH.read_text(encoding="utf-8"))
    dataset = build_causal_dataset(SNAPSHOT_PATH, RISK_PATH)

    causal_model_card = {
        "name": "TwinCausal Lifestyle Causal Model Card",
        "method": summary["method"],
        "dag": {
            "nodes": [
                {"id": "demographics", "label": "Demographics"},
                {"id": "prior_health", "label": "Prior health trends"},
                {"id": "lifestyle", "label": "Lifestyle exposures"},
                {"id": "digital_twin", "label": "Digital twin state"},
                {"id": "disease_risk", "label": "Predicted disease risk"},
            ],
            "edges": [
                ["demographics", "lifestyle"],
                ["demographics", "prior_health"],
                ["demographics", "disease_risk"],
                ["prior_health", "lifestyle"],
                ["prior_health", "digital_twin"],
                ["lifestyle", "digital_twin"],
                ["digital_twin", "disease_risk"],
                ["lifestyle", "disease_risk"],
            ],
        },
        "lifestyle_exposures": [labelize(exposure) for exposure in LIFESTYLE_EXPOSURES],
        "confounders": [labelize(confounder) for confounder in CONFOUNDERS],
        "targets": [labelize(target) for target in DISEASE_RISK_TARGETS],
        "identification_strategy": [
            "Represent lifestyle factors as exposures.",
            "Adjust for demographics and prior health trend confounders.",
            "Estimate adjusted lifestyle contribution signals using permutation importance.",
            "Compare adjusted signals against unadjusted correlation proxies.",
        ],
        "assumptions": [
            "Relevant confounders are represented in the synthetic dataset.",
            "Lifestyle exposure timestamps precede the disease-risk output window.",
            "No unmeasured confounding is assumed for prototype interpretation.",
            "Synthetic data generation logic is not equivalent to clinical ground truth.",
        ],
        "sensitivity_notes": [
            "Adjusted scores can change if confounders are removed or reweighted.",
            "Low-prevalence disease targets may produce unstable contributor rankings.",
            "Counterfactual scenarios use simplified effect scaling and should be treated as illustrative.",
        ],
        "adjusted_vs_unadjusted": build_adjusted_vs_unadjusted(dataset, summary),
        "disclaimer": (
            "This causal layer is designed for research-prototype explainability. "
            "It should not be interpreted as clinical causal proof."
        ),
    }

    CAUSAL_MODEL_CARD_PATH.write_text(
        json.dumps(causal_model_card, indent=2), encoding="utf-8"
    )

    print("Causal model card generated.")
    print(json.dumps(causal_model_card, indent=2))
    print(f"Causal model card written to: {CAUSAL_MODEL_CARD_PATH}")


if __name__ == "__main__":
    main()
