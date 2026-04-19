from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = ROOT / "data" / "synthetic"

REQUIRED_TABLES = {
    "patients": ["patient_id", "birth_year", "sex", "site_id"],
    "observations": ["patient_id", "timestamp", "variable_name", "value"],
    "lifestyle_factors": ["patient_id", "timestamp", "factor_name", "value"],
    "diagnoses": [
        "patient_id",
        "diagnosis_code",
        "diagnosis_name",
        "diagnosis_timestamp",
    ],
    "site_metadata": ["site_id", "site_name"],
}


def validate_required_files() -> list[str]:
    errors = []

    for table_name in REQUIRED_TABLES:
        path = DATA_DIR / f"{table_name}.csv"
        if not path.exists():
            errors.append(f"Missing file: {path}")

    return errors


def validate_required_columns() -> list[str]:
    errors = []

    for table_name, columns in REQUIRED_TABLES.items():
        path = DATA_DIR / f"{table_name}.csv"

        if not path.exists():
            continue

        dataframe = pd.read_csv(path, nrows=5)
        missing_columns = [column for column in columns if column not in dataframe.columns]

        if missing_columns:
            errors.append(
                f"{table_name}.csv missing required columns: {', '.join(missing_columns)}"
            )

    return errors


def validate_patient_references() -> list[str]:
    errors = []
    patients_path = DATA_DIR / "patients.csv"

    if not patients_path.exists():
        return errors

    patient_ids = set(pd.read_csv(patients_path, usecols=["patient_id"])["patient_id"])

    for table_name in ["observations", "lifestyle_factors", "diagnoses"]:
        path = DATA_DIR / f"{table_name}.csv"

        if not path.exists():
            continue

        table_patient_ids = set(pd.read_csv(path, usecols=["patient_id"])["patient_id"])
        unknown_ids = table_patient_ids - patient_ids

        if unknown_ids:
            errors.append(
                f"{table_name}.csv references unknown patient IDs: {len(unknown_ids)}"
            )

    return errors


def validate_site_references() -> list[str]:
    errors = []
    patients_path = DATA_DIR / "patients.csv"
    site_metadata_path = DATA_DIR / "site_metadata.csv"

    if not patients_path.exists() or not site_metadata_path.exists():
        return errors

    patient_site_ids = set(pd.read_csv(patients_path, usecols=["site_id"])["site_id"])
    metadata_site_ids = set(
        pd.read_csv(site_metadata_path, usecols=["site_id"])["site_id"]
    )

    missing_sites = patient_site_ids - metadata_site_ids

    if missing_sites:
        errors.append(
            f"patients.csv references site IDs missing from site_metadata.csv: {missing_sites}"
        )

    return errors


def validate_non_empty_tables() -> list[str]:
    errors = []

    for table_name in REQUIRED_TABLES:
        path = DATA_DIR / f"{table_name}.csv"

        if not path.exists():
            continue

        dataframe = pd.read_csv(path)

        if dataframe.empty:
            errors.append(f"{table_name}.csv is empty")

    return errors


def main() -> None:
    errors = []
    errors.extend(validate_required_files())
    errors.extend(validate_required_columns())
    errors.extend(validate_non_empty_tables())
    errors.extend(validate_patient_references())
    errors.extend(validate_site_references())

    if errors:
        print("Synthetic data validation failed:")
        for error in errors:
            print(f"- {error}")
        raise SystemExit(1)

    print("Synthetic data validation passed.")
    print(f"Validated data directory: {DATA_DIR}")


if __name__ == "__main__":
    main()
