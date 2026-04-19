from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = ROOT / "data" / "synthetic"

SITE_TABLES = [
    "patients",
    "observations",
    "lifestyle_factors",
    "diagnoses",
]


def main() -> None:
    patients = pd.read_csv(DATA_DIR / "patients.csv")
    site_metadata = pd.read_csv(DATA_DIR / "site_metadata.csv")

    tables = {
        table_name: pd.read_csv(DATA_DIR / f"{table_name}.csv")
        for table_name in SITE_TABLES
    }

    for site in site_metadata.itertuples(index=False):
        site_id = site.site_id
        site_dir = DATA_DIR / site_id
        site_dir.mkdir(parents=True, exist_ok=True)

        site_patients = patients[patients["site_id"] == site_id]
        site_patient_ids = set(site_patients["patient_id"])

        site_patients.to_csv(site_dir / "patients.csv", index=False)

        for table_name in ["observations", "lifestyle_factors", "diagnoses"]:
            site_table = tables[table_name][
                tables[table_name]["patient_id"].isin(site_patient_ids)
            ]
            site_table.to_csv(site_dir / f"{table_name}.csv", index=False)

        pd.DataFrame([site._asdict()]).to_csv(
            site_dir / "site_metadata.csv", index=False
        )

        print(
            f"Wrote {site_id}: "
            f"{len(site_patients)} patients, "
            f"{len(pd.read_csv(site_dir / 'observations.csv'))} observations, "
            f"{len(pd.read_csv(site_dir / 'lifestyle_factors.csv'))} lifestyle rows, "
            f"{len(pd.read_csv(site_dir / 'diagnoses.csv'))} diagnoses"
        )


if __name__ == "__main__":
    main()
