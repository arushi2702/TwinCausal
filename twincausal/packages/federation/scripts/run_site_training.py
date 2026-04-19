from __future__ import annotations

import argparse
import json
from pathlib import Path

from local_training.disease_risk import summarize_model_update, train_site_model


ROOT = Path(__file__).resolve().parents[3]
DEFAULT_SITE_DIR = ROOT / "data" / "synthetic" / "site-a"
OUTPUT_DIR = ROOT / "data" / "synthetic" / "federated_updates"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Train one local TwinCausal disease-risk model for a synthetic federated site."
    )
    parser.add_argument(
        "--site-dir",
        type=Path,
        default=DEFAULT_SITE_DIR,
        help="Path to the federated site data directory.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    site_dir = args.site_dir.resolve()

    if not site_dir.exists():
        raise FileNotFoundError(f"Site directory does not exist: {site_dir}")

    update = train_site_model(site_dir)
    summary = summarize_model_update(update)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output_path = OUTPUT_DIR / f"{summary['site_id']}_model_update.json"

    output_path.write_text(json.dumps(update, indent=2), encoding="utf-8")

    print("Local site training complete.")
    print(json.dumps(summary, indent=2))
    print(f"Model update written to: {output_path}")


if __name__ == "__main__":
    main()
