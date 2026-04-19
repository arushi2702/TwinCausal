# TwinCausal Federated Learning Prototype

This package contains the MVP federated learning simulation for TwinCausal.

## Purpose

The Phase 5 prototype demonstrates how TwinCausal can train disease-risk models across multiple synthetic site boundaries without centralizing raw patient-level data.

For the current MVP, the federation layer is a local simulation:

- Each site has its own local dataset folder.
- Each site trains a local disease-risk model.
- Site-level model updates and metrics are written to a shared synthetic output folder.
- A federated summary aggregates site-level metrics.

A full Flower-based server/client deployment can be added later when the environment uses a compatible Python version.

## Current Structure

```text
packages/federation/
  local_training/
    disease_risk.py
  scripts/
    run_site_training.py
    run_federated_simulation.py
```

## Inputs

The simulation expects site-level data folders under:

```text
twincausal/data/synthetic
```

Example:

```text
site-a/
site-b/
site-c/
```

Each site folder should contain:

```text
patients.csv
observations.csv
lifestyle_factors.csv
diagnoses.csv
site_metadata.csv
```

## Outputs

Federated model updates and summaries are written to:

```text
twincausal/data/synthetic/federated_updates
```

Current outputs include:

```text
site-a_model_update.json
site-b_model_update.json
site-c_model_update.json
federated_simulation_summary.json
```

Generated model update files are local MVP artifacts and should not be treated as production-safe privacy-preserving outputs yet.

## Run One Site

From the API folder with the Python virtual environment active:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\api
.venv\Scripts\Activate.ps1
$env:PYTHONPATH="..\..\packages\federation"

python ..\..\packages\federation\scripts\run_site_training.py --site-dir ..\..\data\synthetic\site-a
```

## Run Full Federated Simulation

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\api
.venv\Scripts\Activate.ps1
$env:PYTHONPATH="..\..\packages\federation"

python ..\..\packages\federation\scripts\run_federated_simulation.py
```

## API Route

After running the full simulation, start the API:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Then open:

```text
http://localhost:8000/federation/summary
```

## Frontend Route

The frontend status page is available at:

```text
http://localhost:3000/federation
```

## Current Modeling Approach

The current local model uses:

- Patient age
- Mean vitals and lab trends
- Mean lifestyle exposure values
- One binary classifier per disease target
- Logistic-loss SGD classifiers from scikit-learn
- Site-level AUC and positive-rate summaries

This is intentionally simple. It gives us a working federated training skeleton before we move to stronger temporal digital twin modeling.

## Known Limitations

- This is a local simulation, not a production federated network.
- Raw synthetic data still exists on one developer machine.
- Model updates are not securely aggregated.
- Differential privacy is not implemented yet.
- Flower is not installed in the current Python 3.13 environment.
- The model uses mean aggregated features, not a true temporal neural model yet.
- Metrics are evaluated on the same data used for local training.

## Next Improvements

- Add a real temporal feature pipeline.
- Train digital twin sequence models.
- Add holdout validation splits.
- Add secure aggregation simulation.
- Add differential privacy noise.
- Add a Flower implementation using a compatible Python version.
