# TwinCausal Lifestyle Causal Inference and Counterfactual Simulation

This package contains the MVP causal inference and lifestyle counterfactual simulation pipeline for TwinCausal.

## Purpose

Phase 7 estimates which lifestyle factors may contribute to predicted disease risks and simulates possible disease-risk shifts under lifestyle-change scenarios.

This is a research prototype. The outputs are causal-style signals and counterfactual demonstrations, not validated clinical claims.

## Current Structure

```text
packages/ml/causal/
  causal_dataset.py
  run_causal_analysis.py
  run_counterfactual_simulation.py
```

## Inputs

The causal pipeline reads digital twin artifacts from:

```text
twincausal/data/synthetic/digital_twin_artifacts
```

Required files:

```text
digital_twin_snapshots.csv
patient_disease_risks.csv
```

## Causal Dataset

`causal_dataset.py` merges:

- Patient digital twin snapshot features
- Patient disease-risk outputs

Lifestyle exposures:

- alcohol_units_per_week_mean
- exercise_minutes_per_week_mean
- sleep_quality_score_mean
- diet_quality_score_mean
- stress_level_mean
- sedentary_hours_per_day_mean

Confounders:

- age
- sex_encoded
- bmi_mean
- glucose_mean
- systolic_bp_mean
- cholesterol_total_mean

Disease risk targets:

- type_2_diabetes_risk
- hypertension_risk
- chronic_kidney_disease_risk
- coronary_artery_disease_risk
- depression_risk
- COPD_risk
- obesity_risk
- liver_disease_risk

## Causal Analysis

`run_causal_analysis.py` uses a confounder-adjusted permutation importance prototype.

It trains a Random Forest regressor for each disease-risk target using lifestyle exposures and confounders, then ranks lifestyle factors by their adjusted importance.

Outputs:

```text
twincausal/data/synthetic/causal_artifacts/lifestyle_causal_summary.json
twincausal/data/synthetic/causal_artifacts/patient_lifestyle_contributors.csv
```

## Counterfactual Simulation

`run_counterfactual_simulation.py` simulates lifestyle-change scenarios using correlation-scaled effects.

Current scenarios:

- improve_activity
- improve_sleep_and_stress
- improve_diet

Outputs:

```text
twincausal/data/synthetic/causal_artifacts/counterfactual_lifestyle_simulations.csv
twincausal/data/synthetic/causal_artifacts/counterfactual_simulation_summary.json
```

## Run Causal Analysis

From the API folder with the Python virtual environment active:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\api
.venv\Scripts\Activate.ps1
$env:PYTHONPATH="..\..\packages\ml\causal"

python ..\..\packages\ml\causal\run_causal_analysis.py
```

## Run Counterfactual Simulation

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\api
.venv\Scripts\Activate.ps1
$env:PYTHONPATH="..\..\packages\ml\causal"

python ..\..\packages\ml\causal\run_counterfactual_simulation.py
```

## API Routes

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Then open:

```text
http://localhost:8000/causal/summary
http://localhost:8000/causal/patient-contributors
http://localhost:8000/causal/patient-contributors/site-a-p-0001
http://localhost:8000/causal/counterfactual-summary
http://localhost:8000/causal/counterfactuals
http://localhost:8000/causal/counterfactuals/site-a-p-0001
```

## Frontend Route

The lifestyle causes page is available at:

```text
http://localhost:3000/causes
```

## Known Limitations

- This is not a rigorous causal identification pipeline yet.
- The analysis uses synthetic data.
- It estimates lifestyle contribution signals, not clinical causal proof.
- Counterfactual scenarios use simple correlation-scaled effects.
- No formal assumptions graph or causal DAG is implemented yet.
- No sensitivity analysis is implemented yet.
- The frontend currently displays representative static examples rather than live API data.

## Next Improvements

- Add a causal DAG.
- Add doubly robust estimation.
- Add propensity models.
- Add sensitivity analysis.
- Connect frontend to live causal APIs.
- Add counterfactual visualization page.
