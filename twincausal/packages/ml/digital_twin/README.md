# TwinCausal Digital Twin Disease-Risk Model

This package contains the MVP digital twin feature pipeline and disease-risk model for TwinCausal.

## Purpose

The Phase 6 model turns longitudinal synthetic health data into patient-level digital twin snapshots, then predicts likely disease risks.

The goal is not clinical accuracy yet. The goal is to create a working end-to-end prototype that demonstrates:

- Time-series trend extraction
- Patient digital twin snapshot representation
- Disease-risk prediction
- Patient-level ranked disease likelihoods
- Model summary artifacts for the API and frontend

## Current Structure

```text
packages/ml/digital_twin/
  feature_builder.py
  train_risk_model.py
```

## Inputs

The model reads site-level synthetic data from:

```text
twincausal/data/synthetic/site-a
twincausal/data/synthetic/site-b
twincausal/data/synthetic/site-c
```

Each site folder should contain:

```text
patients.csv
observations.csv
lifestyle_factors.csv
diagnoses.csv
site_metadata.csv
```

## Feature Pipeline

`feature_builder.py` creates a monthly patient panel from:

- Observations such as vitals, labs, BMI, glucose, cholesterol, and stress score
- Lifestyle factors such as exercise, sleep quality, diet quality, stress, alcohol, and sedentary time
- Patient demographics such as age and encoded sex

It then builds patient digital twin snapshots using:

- Mean values over time
- First recorded values
- Last recorded values
- Per-feature trend slopes
- Demographic features

## Disease Targets

The MVP predicts risk scores for:

- type_2_diabetes
- hypertension
- chronic_kidney_disease
- coronary_artery_disease
- depression
- COPD
- obesity
- liver_disease

## Current Modeling Approach

`train_risk_model.py` trains one Random Forest classifier per disease target.

For each target, it produces:

- AUC on a holdout split
- Positive label rate
- Top feature importances
- Patient-level risk probability

This is stronger than the Phase 5 local federated model because it includes digital twin trend features instead of only simple mean features.

## Outputs

Artifacts are written to:

```text
twincausal/data/synthetic/digital_twin_artifacts
```

Current outputs:

```text
disease_risk_model_summary.json
patient_disease_risks.csv
```

## Run Training

From the API folder with the Python virtual environment active:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\api
.venv\Scripts\Activate.ps1
$env:PYTHONPATH="..\..\packages\ml\digital_twin"

python ..\..\packages\ml\digital_twin\train_risk_model.py
```

## API Routes

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Then open:

```text
http://localhost:8000/digital-twin/model-summary
http://localhost:8000/digital-twin/patient-risks
http://localhost:8000/digital-twin/patient-risks/site-a-p-0001
```

## Frontend Route

The disease-risk page is available at:

```text
http://localhost:3000/risks
```

## Known Limitations

- This is not a clinical model.
- Data is synthetic.
- Features are snapshot summaries, not a full neural sequence model.
- The model is trained centrally after synthetic site data is already generated locally.
- Risk scores are prototype probabilities, not validated medical predictions.
- The frontend currently displays representative static examples rather than live API data.

## Next Improvements

- Connect the frontend to the live digital twin API.
- Add patient search.
- Add risk trend charts.
- Add model uncertainty estimates.
- Add SHAP or permutation-based explainability.
- Replace snapshot model with a sequence model later.
