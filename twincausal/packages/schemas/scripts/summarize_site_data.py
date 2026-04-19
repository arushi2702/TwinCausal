from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = ROOT / "data" / "synthetic"
OUTPUT_PATH = DATA_DIR / "site_validation_summary.csv"

SITE_TABLES = [
    "patients",
    "observations",
    "lifestyle_factors",
    "diagnoses",
    "site_metadata",
]


def validate_site_dir(site_dir: Path) -> dict[str, object]:
    result: dict[str, object] = {
        "site_id": site_dir.name,
        "valid": True,
        "errors": "",
    }

    errors = []

    for table in SITE_TABLES:
        path = site_dir / f"{table}.csv"
        exists = path.exists()
        result[f"{table}_exists"] = exists

        if not exists:
            errors.append(f"missing {table}.csv")
            result["valid"] = False
            result[f"{table}_rows"] = 0
            continue

        result[f"{table}_rows"] = len(pd.read_csv(path))

    if errors:
        result["errors"] = "; ".join(errors)

    return result


def main() -> None:
    site_dirs = [
        path for path in DATA_DIR.iterdir() if path.is_dir() and path.name.startswith("site-")
    ]

    if not site_dirs:
        print("No site folders found. Run split_synthetic_by_site.py first.")
        raise SystemExit(1)

    summary = pd.DataFrame([validate_site_dir(site_dir) for site_dir in site_dirs])
    summary.to_csv(OUTPUT_PATH, index=False)

    print("Site validation summary written.")
    print(f"Output: {OUTPUT_PATH}")
    print(summary.to_string(index=False))


if __name__ == "__main__":
    main()
