# TwinCausal Data Schema

## Goal
Define the minimum dataset structure needed for TwinCausal to predict likely diseases from time-series trends and investigate lifestyle-related causal contributors.

## Dataset Structure
For the MVP, each federated site should provide de-identified patient data in tabular CSV or Parquet format.

The schema is split into 5 logical tables:

1. `patients`
2. `observations`
3. `lifestyle_factors`
4. `diagnoses`
5. `site_metadata`

## 1. patients

One row per de-identified patient.

| Column | Type | Required | Description |
|---|---|---:|---|
| patient_id | string | yes | De-identified patient identifier |
| birth_year | integer | yes | Year of birth, not full date of birth |
| sex | string | yes | Biological sex or recorded sex |
| ethnicity | string | no | Optional broad ethnicity category |
| site_id | string | yes | Federated site identifier |

## 2. observations

Longitudinal clinical and biometric measurements.

| Column | Type | Required | Description |
|---|---|---:|---|
| patient_id | string | yes | De-identified patient identifier |
| timestamp | datetime | yes | Observation timestamp |
| variable_name | string | yes | Name of measured variable |
| value | float/string | yes | Observed value |
| unit | string | no | Measurement unit |
| source | string | no | EHR, wearable, survey, lab, etc. |

Example `variable_name` values:
- heart_rate
- systolic_bp
- diastolic_bp
- glucose
- hba1c
- cholesterol_total
- sleep_hours
- steps
- weight
- bmi
- stress_score

## 3. lifestyle_factors

Lifestyle exposures over time.

| Column | Type | Required | Description |
|---|---|---:|---|
| patient_id | string | yes | De-identified patient identifier |
| timestamp | datetime | yes | Time when lifestyle factor was recorded |
| factor_name | string | yes | Lifestyle factor name |
| value | float/string | yes | Recorded exposure value |
| unit | string | no | Unit or category |
| source | string | no | Survey, wearable, clinician note, etc. |

Example `factor_name` values:
- smoking_status
- alcohol_units_per_week
- exercise_minutes_per_week
- sleep_quality_score
- diet_quality_score
- stress_level
- sedentary_hours_per_day
- occupation_risk_level

## 4. diagnoses

Known diagnosis labels for training and validation.

| Column | Type | Required | Description |
|---|---|---:|---|
| patient_id | string | yes | De-identified patient identifier |
| diagnosis_code | string | yes | ICD/SNOMED/local disease code |
| diagnosis_name | string | yes | Human-readable disease name |
| diagnosis_timestamp | datetime | yes | Date/time of diagnosis |
| status | string | no | active, resolved, suspected, historical |

Example disease targets:
- type_2_diabetes
- hypertension
- coronary_artery_disease
- chronic_kidney_disease
- depression
- COPD
- obesity
- liver_disease

## 5. site_metadata

Basic metadata for each federated data provider.

| Column | Type | Required | Description |
|---|---|---:|---|
| site_id | string | yes | Federated site identifier |
| site_name | string | yes | Human-readable site name |
| country | string | no | Country or region |
| data_start_date | date | no | Earliest available data date |
| data_end_date | date | no | Latest available data date |
| patient_count | integer | no | Number of de-identified patients |

## Privacy Constraints
- No direct identifiers such as name, phone, email, address, government ID, or exact date of birth.
- Use de-identified `patient_id` values.
- Prefer year of birth over full date of birth.
- Each federated site keeps raw patient data local.
- Only model updates, metrics, or approved aggregate outputs leave the local site.

## MVP Assumptions
- Data is already de-identified.
- All timestamps are normalized to a consistent timezone or relative timeline.
- Disease labels are available for supervised training.
- Lifestyle factors are recorded before the disease outcome window when used for causal analysis.
