from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[3]
OUTPUT_DIR = ROOT / "data" / "synthetic"

SITES = [
    ("site-a", "Synthetic Hospital A", "North India"),
    ("site-b", "Synthetic Hospital B", "South India"),
    ("site-c", "Synthetic Wellness Cohort", "West India"),
]

DISEASES = [
    ("E11", "type_2_diabetes"),
    ("I10", "hypertension"),
    ("N18", "chronic_kidney_disease"),
    ("I25", "coronary_artery_disease"),
    ("F32", "depression"),
    ("J44", "COPD"),
    ("E66", "obesity"),
    ("K76", "liver_disease"),
]

OBSERVATION_VARIABLES = [
    "heart_rate",
    "systolic_bp",
    "diastolic_bp",
    "glucose",
    "hba1c",
    "cholesterol_total",
    "weight",
    "bmi",
    "stress_score",
]

LIFESTYLE_FACTORS = [
    "smoking_status",
    "alcohol_units_per_week",
    "exercise_minutes_per_week",
    "sleep_quality_score",
    "diet_quality_score",
    "stress_level",
    "sedentary_hours_per_day",
]

SEXES = ["female", "male"]
ETHNICITIES = ["north_indian", "south_indian", "west_indian", "east_indian"]


def generate_patients(rng: np.random.Generator, patients_per_site: int) -> pd.DataFrame:
    rows = []

    for site_id, _, _ in SITES:
        for index in range(patients_per_site):
            rows.append(
                {
                    "patient_id": f"{site_id}-p-{index + 1:04d}",
                    "birth_year": int(rng.integers(1945, 2004)),
                    "sex": rng.choice(SEXES),
                    "ethnicity": rng.choice(ETHNICITIES),
                    "site_id": site_id,
                }
            )

    return pd.DataFrame(rows)


def generate_observations(
    rng: np.random.Generator, patients: pd.DataFrame, months: int
) -> pd.DataFrame:
    rows = []

    for patient in patients.itertuples(index=False):
        baseline_age = 2026 - patient.birth_year
        base_bmi = rng.normal(25 + baseline_age * 0.03, 4)
        base_stress = rng.normal(48, 15)

        for month in range(months):
            timestamp = pd.Timestamp("2024-01-01") + pd.DateOffset(months=month)

            values = {
                "heart_rate": rng.normal(74 + base_stress * 0.04, 7),
                "systolic_bp": rng.normal(112 + baseline_age * 0.35 + base_bmi * 0.45, 9),
                "diastolic_bp": rng.normal(72 + baseline_age * 0.12 + base_bmi * 0.18, 6),
                "glucose": rng.normal(90 + base_bmi * 0.9 + month * 0.08, 12),
                "hba1c": rng.normal(5.2 + base_bmi * 0.025 + month * 0.005, 0.35),
                "cholesterol_total": rng.normal(175 + base_bmi * 1.1, 22),
                "weight": rng.normal(60 + base_bmi * 1.2, 8),
                "bmi": rng.normal(base_bmi + month * 0.01, 1.2),
                "stress_score": np.clip(rng.normal(base_stress, 10), 0, 100),
            }

            for variable_name, value in values.items():
                rows.append(
                    {
                        "patient_id": patient.patient_id,
                        "timestamp": timestamp.isoformat(),
                        "variable_name": variable_name,
                        "value": round(float(value), 2),
                        "unit": infer_unit(variable_name),
                        "source": "synthetic_generator",
                    }
                )

    return pd.DataFrame(rows)


def generate_lifestyle_factors(
    rng: np.random.Generator, patients: pd.DataFrame, months: int
) -> pd.DataFrame:
    rows = []

    for patient in patients.itertuples(index=False):
        smoker = rng.choice(["never", "former", "current"], p=[0.62, 0.24, 0.14])
        exercise_base = max(0, rng.normal(145, 70))
        sleep_base = np.clip(rng.normal(6.8, 1.1), 3, 10)
        stress_base = np.clip(rng.normal(48, 18), 0, 100)

        for month in range(months):
            timestamp = pd.Timestamp("2024-01-01") + pd.DateOffset(months=month)

            values = {
                "smoking_status": smoker,
                "alcohol_units_per_week": max(0, rng.normal(4.5, 4)),
                "exercise_minutes_per_week": max(0, rng.normal(exercise_base, 45)),
                "sleep_quality_score": np.clip(rng.normal(sleep_base * 10, 11), 0, 100),
                "diet_quality_score": np.clip(rng.normal(62, 16), 0, 100),
                "stress_level": np.clip(rng.normal(stress_base, 13), 0, 100),
                "sedentary_hours_per_day": np.clip(rng.normal(7.4, 2.4), 1, 16),
            }

            for factor_name, value in values.items():
                rows.append(
                    {
                        "patient_id": patient.patient_id,
                        "timestamp": timestamp.isoformat(),
                        "factor_name": factor_name,
                        "value": round(float(value), 2)
                        if isinstance(value, (float, np.floating))
                        else value,
                        "unit": infer_lifestyle_unit(factor_name),
                        "source": "synthetic_generator",
                    }
                )

    return pd.DataFrame(rows)


def generate_diagnoses(
    rng: np.random.Generator,
    patients: pd.DataFrame,
    observations: pd.DataFrame,
    lifestyle: pd.DataFrame,
) -> pd.DataFrame:
    observation_wide = observations.pivot_table(
        index="patient_id", columns="variable_name", values="value", aggfunc="mean"
    )
    lifestyle_wide = lifestyle.pivot_table(
        index="patient_id", columns="factor_name", values="value", aggfunc=first_numeric
    )

    rows = []

    for patient in patients.itertuples(index=False):
        patient_id = patient.patient_id
        age = 2026 - patient.birth_year
        bmi = float(observation_wide.loc[patient_id, "bmi"])
        glucose = float(observation_wide.loc[patient_id, "glucose"])
        systolic_bp = float(observation_wide.loc[patient_id, "systolic_bp"])
        stress = float(lifestyle_wide.loc[patient_id, "stress_level"])
        exercise = float(lifestyle_wide.loc[patient_id, "exercise_minutes_per_week"])
        sedentary = float(lifestyle_wide.loc[patient_id, "sedentary_hours_per_day"])

        disease_probabilities = {
            "type_2_diabetes": sigmoid(-7.0 + 0.055 * age + 0.09 * bmi + 0.025 * glucose),
            "hypertension": sigmoid(-8.0 + 0.065 * age + 0.035 * systolic_bp + 0.035 * bmi),
            "chronic_kidney_disease": sigmoid(-8.5 + 0.07 * age + 0.04 * glucose + 0.02 * systolic_bp),
            "coronary_artery_disease": sigmoid(-8.0 + 0.075 * age + 0.04 * bmi + 0.01 * sedentary),
            "depression": sigmoid(-5.0 + 0.035 * stress - 0.004 * exercise),
            "COPD": sigmoid(-4.7 + 0.02 * age),
            "obesity": sigmoid(-7.5 + 0.28 * bmi),
            "liver_disease": sigmoid(-5.5 + 0.025 * bmi),
        }

        for code, disease_name in DISEASES:
            if rng.random() < disease_probabilities[disease_name]:
                rows.append(
                    {
                        "patient_id": patient_id,
                        "diagnosis_code": code,
                        "diagnosis_name": disease_name,
                        "diagnosis_timestamp": (
                            pd.Timestamp("2025-01-01")
                            + pd.DateOffset(months=int(rng.integers(0, 12)))
                        ).isoformat(),
                        "status": "active",
                    }
                )

    return pd.DataFrame(rows)


def infer_unit(variable_name: str) -> str:
    units = {
        "heart_rate": "bpm",
        "systolic_bp": "mmHg",
        "diastolic_bp": "mmHg",
        "glucose": "mg/dL",
        "hba1c": "percent",
        "cholesterol_total": "mg/dL",
        "weight": "kg",
        "bmi": "kg/m2",
        "stress_score": "score_0_100",
    }
    return units.get(variable_name, "")


def infer_lifestyle_unit(factor_name: str) -> str:
    units = {
        "smoking_status": "category",
        "alcohol_units_per_week": "units/week",
        "exercise_minutes_per_week": "minutes/week",
        "sleep_quality_score": "score_0_100",
        "diet_quality_score": "score_0_100",
        "stress_level": "score_0_100",
        "sedentary_hours_per_day": "hours/day",
    }
    return units.get(factor_name, "")


def first_numeric(values: pd.Series):
    numeric_values = pd.to_numeric(values, errors="coerce").dropna()

    if len(numeric_values) == 0:
        return np.nan

    return numeric_values.mean()


def sigmoid(value: float) -> float:
    return 1 / (1 + np.exp(-value))


def main() -> None:
    rng = np.random.default_rng(42)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    patients = generate_patients(rng, patients_per_site=120)
    observations = generate_observations(rng, patients, months=18)
    lifestyle = generate_lifestyle_factors(rng, patients, months=18)
    diagnoses = generate_diagnoses(rng, patients, observations, lifestyle)

    site_metadata = pd.DataFrame(
        [
            {
                "site_id": site_id,
                "site_name": site_name,
                "country": "India",
                "region": region,
                "data_start_date": "2024-01-01",
                "data_end_date": "2025-06-01",
                "patient_count": len(patients[patients["site_id"] == site_id]),
            }
            for site_id, site_name, region in SITES
        ]
    )

    patients.to_csv(OUTPUT_DIR / "patients.csv", index=False)
    observations.to_csv(OUTPUT_DIR / "observations.csv", index=False)
    lifestyle.to_csv(OUTPUT_DIR / "lifestyle_factors.csv", index=False)
    diagnoses.to_csv(OUTPUT_DIR / "diagnoses.csv", index=False)
    site_metadata.to_csv(OUTPUT_DIR / "site_metadata.csv", index=False)

    print(f"Synthetic data written to: {OUTPUT_DIR}")
    print(f"Patients: {len(patients)}")
    print(f"Observations: {len(observations)}")
    print(f"Lifestyle rows: {len(lifestyle)}")
    print(f"Diagnoses: {len(diagnoses)}")


if __name__ == "__main__":
    main()
