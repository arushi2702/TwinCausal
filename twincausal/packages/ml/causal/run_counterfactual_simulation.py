from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

from causal_dataset import DISEASE_RISK_TARGETS, LIFESTYLE_EXPOSURES, build_causal_dataset


ROOT = Path(__file__).resolve().parents[3]
ARTIFACT_DIR = ROOT / "data" / "synthetic" / "digital_twin_artifacts"
CAUSAL_DIR = ROOT / "data" / "synthetic" / "causal_artifacts"

SNAPSHOT_PATH = ARTIFACT_DIR / "digital_twin_snapshots.csv"
RISK_PATH = ARTIFACT_DIR / "patient_disease_risks.csv"
SIMULATION_PATH = CAUSAL_DIR / "counterfactual_lifestyle_simulations.csv"
SUMMARY_PATH = CAUSAL_DIR / "counterfactual_simulation_summary.json"


SCENARIOS = {
    "improve_activity": {
        "exercise_minutes_per_week_mean": 60,
        "sedentary_hours_per_day_mean": -1.5,
    },
    "improve_sleep_and_stress": {
        "sleep_quality_score_mean": 12,
        "stress_level_mean": -12,
    },
    "improve_diet": {
        "diet_quality_score_mean": 15,
        "alcohol_units_per_week_mean": -2,
    },
}


def estimate_factor_effects(dataset: pd.DataFrame) -> dict[str, dict[str, float]]:
    effects: dict[str, dict[str, float]] = {}

    for target in DISEASE_RISK_TARGETS:
        effects[target] = {}

        for exposure in LIFESTYLE_EXPOSURES:
            correlation = dataset[[exposure, target]].corr().iloc[0, 1]

            if np.isnan(correlation):
                correlation = 0.0

            effects[target][exposure] = float(correlation) * 0.015

    return effects


def simulate_counterfactuals(dataset: pd.DataFrame) -> pd.DataFrame:
    effects = estimate_factor_effects(dataset)
    rows = []

    for patient in dataset.itertuples(index=False):
        patient_dict = patient._asdict()

        for scenario_name, changes in SCENARIOS.items():
            row = {
                "patient_id": patient_dict["patient_id"],
                "site_id": patient_dict["site_id"],
                "scenario": scenario_name,
            }

            for target in DISEASE_RISK_TARGETS:
                baseline = float(patient_dict[target])
                delta = 0.0

                for exposure, change in changes.items():
                    delta += effects[target][exposure] * change

                simulated = float(np.clip(baseline + delta, 0, 1))

                row[f"{target.replace('_risk', '')}_baseline"] = round(baseline, 4)
                row[f"{target.replace('_risk', '')}_simulated"] = round(simulated, 4)
                row[f"{target.replace('_risk', '')}_delta"] = round(
                    simulated - baseline, 4
                )

            rows.append(row)

    return pd.DataFrame(rows)


def summarize_simulations(simulations: pd.DataFrame) -> dict[str, object]:
    summary = {
        "method": "correlation_scaled_lifestyle_counterfactual",
        "scenarios": {},
    }

    for scenario_name, scenario_data in simulations.groupby("scenario"):
        disease_summaries = {}

        delta_columns = [
            column for column in scenario_data.columns if column.endswith("_delta")
        ]

        for column in delta_columns:
            disease = column.replace("_delta", "")
            disease_summaries[disease] = {
                "mean_delta": round(float(scenario_data[column].mean()), 5),
                "median_delta": round(float(scenario_data[column].median()), 5),
            }

        summary["scenarios"][scenario_name] = disease_summaries

    return summary


def main() -> None:
    CAUSAL_DIR.mkdir(parents=True, exist_ok=True)

    dataset = build_causal_dataset(SNAPSHOT_PATH, RISK_PATH)
    simulations = simulate_counterfactuals(dataset)
    summary = summarize_simulations(simulations)

    simulations.to_csv(SIMULATION_PATH, index=False)
    SUMMARY_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print("Counterfactual lifestyle simulations complete.")
    print(json.dumps(summary, indent=2))
    print(f"Simulation rows written to: {SIMULATION_PATH}")
    print(f"Simulation summary written to: {SUMMARY_PATH}")


if __name__ == "__main__":
    main()
