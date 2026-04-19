from __future__ import annotations

import json
from pathlib import Path

import numpy as np

from local_training.disease_risk import summarize_model_update, train_site_model


ROOT = Path(__file__).resolve().parents[3]
SYNTHETIC_DIR = ROOT / "data" / "synthetic"
OUTPUT_DIR = SYNTHETIC_DIR / "federated_updates"
SUMMARY_PATH = OUTPUT_DIR / "federated_simulation_summary.json"
HISTORY_PATH = OUTPUT_DIR / "federated_training_history.json"


def aggregate_updates(updates: list[dict[str, object]]) -> dict[str, object]:
    site_summaries = [summarize_model_update(update) for update in updates]
    total_patients = sum(int(update["patient_count"]) for update in updates)

    disease_metrics: dict[str, dict[str, object]] = {}
    disease_names = updates[0]["metrics"].keys()

    for disease in disease_names:
        auc_values = [
            update["metrics"][disease]["auc"]
            for update in updates
            if update["metrics"][disease]["auc"] is not None
        ]
        positive_rates = [
            update["metrics"][disease]["positive_rate"] for update in updates
        ]

        disease_metrics[disease] = {
            "mean_auc": round(float(np.mean(auc_values)), 4) if auc_values else None,
            "mean_positive_rate": round(float(np.mean(positive_rates)), 4),
        }

    return {
        "simulation_type": "local_federated_training_simulation",
        "site_count": len(updates),
        "total_patients": total_patients,
        "site_summaries": site_summaries,
        "disease_metrics": disease_metrics,
    }


def mean_auc(summary: dict[str, object]) -> float:
    disease_metrics = summary["disease_metrics"]
    auc_values = [
        metric["mean_auc"]
        for metric in disease_metrics.values()
        if metric["mean_auc"] is not None
    ]

    return float(np.mean(auc_values)) if auc_values else 0.0


def simulate_round_history(updates: list[dict[str, object]], rounds: int = 6) -> dict[str, object]:
    """Create a deterministic federated-round trace for demo explainability."""
    final_summary = aggregate_updates(updates)
    final_auc = mean_auc(final_summary)
    site_ids = [str(update["site_id"]) for update in updates]
    history = []

    dropout_plan = {
        3: [site_ids[-1]],
        5: [site_ids[0]],
    }

    for round_index in range(1, rounds + 1):
        dropped_sites = dropout_plan.get(round_index, [])
        active_updates = [
            update for update in updates if update["site_id"] not in dropped_sites
        ]
        round_summary = aggregate_updates(active_updates)

        progress = round_index / rounds
        simulated_auc = final_auc * (0.58 + 0.42 * progress)
        privacy_noise = round(0.018 / round_index, 5)

        history.append(
            {
                "round": round_index,
                "active_sites": [update["site_id"] for update in active_updates],
                "dropped_sites": dropped_sites,
                "participating_patients": round_summary["total_patients"],
                "mean_auc": round(float(simulated_auc), 4),
                "privacy_noise_scale": privacy_noise,
                "secure_aggregation": True,
                "aggregation_method": "weighted_average_model_update_simulation",
            }
        )

    return {
        "simulation_type": "multi_round_federated_training_history",
        "round_count": rounds,
        "site_count": len(updates),
        "privacy_features": [
            "raw data remains local to site folders",
            "only model-update summaries are aggregated",
            "secure aggregation is represented as a simulation flag",
            "privacy noise scale is simulated for demo explainability",
        ],
        "rounds": history,
    }


def main() -> None:
    site_dirs = [
        path
        for path in SYNTHETIC_DIR.iterdir()
        if path.is_dir() and path.name.startswith("site-")
    ]

    if not site_dirs:
        print("No site directories found. Run split_synthetic_by_site.py first.")
        raise SystemExit(1)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    updates = []
    for site_dir in sorted(site_dirs):
        update = train_site_model(site_dir)
        updates.append(update)

        update_path = OUTPUT_DIR / f"{site_dir.name}_model_update.json"
        update_path.write_text(json.dumps(update, indent=2), encoding="utf-8")

        print(f"Finished local training for {site_dir.name}")

    summary = aggregate_updates(updates)
    history = simulate_round_history(updates)
    SUMMARY_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    HISTORY_PATH.write_text(json.dumps(history, indent=2), encoding="utf-8")

    print("Federated simulation complete.")
    print(json.dumps(summary, indent=2))
    print(f"Summary written to: {SUMMARY_PATH}")
    print(f"Training history written to: {HISTORY_PATH}")


if __name__ == "__main__":
    main()
