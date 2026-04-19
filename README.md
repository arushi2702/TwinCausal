# TwinCausal

TwinCausal is a healthcare AI web app prototype. It shows how patient health data over time can be used to predict possible disease risks and understand which lifestyle habits may be affecting those risks.

The project uses fake/synthetic patient data, not real medical records, so it is safe to test and demo.

## Current Standing

- It creates fake patient data from multiple hospitals or health centers.
- Each hospital keeps its own data instead of sending all patient data to one place.
- The system learns disease-risk patterns from these separate sites.
- It creates a digital version of each patient’s health profile using their health trends over time.
- It predicts which diseases or health risks are most likely for a patient.
- It shows which lifestyle factors, like activity, sleep, stress, smoking, or diet, may be linked to those risks.
- It lets users test “what if” scenarios, such as better sleep, more exercise, lower stress, or healthier diet.
- It has a FastAPI backend and a Next.js dashboard where users can view the results.

## Architecture

```text
Synthetic site data
        |
        v
Schema validation and site splitting
        |
        v
Federated training simulation
        |
        v
Digital twin feature builder
        |
        v
Disease-risk model
        |
        v
Lifestyle causal analysis
        |
        v
Counterfactual lifestyle simulation
        |
        v
FastAPI backend
        |
        v
Next.js research console
```

## Main Demo Pages

| Page | Purpose |
|---|---|
| `/` | Product-style landing page |
| `/dashboard` | Live command center and demo readiness |
| `/federation` | Federated rounds, site dropout, privacy story, AUC charts |
| `/risks` | Patient disease-risk rankings and patient search |
| `/patients/[patientId]` | Full patient drill-down: risks, causes, counterfactuals |
| `/causes` | Causal DAG, assumptions, confounders, adjusted-vs-unadjusted signals |
| `/simulations` | Counterfactual baseline-vs-simulated risk shifts |
| `/model-card` | Model evaluation, AUC, feature importance, safety boundaries |
| `http://localhost:8000/docs` | Live FastAPI documentation |

## Tech Stack

Frontend:

- Next.js
- TypeScript
- Tailwind CSS
- Recharts

Backend:

- FastAPI
- Pydantic
- Uvicorn

Data and ML:

- Python
- pandas
- NumPy
- scikit-learn
- synthetic longitudinal patient data

Prototype AI methods:

- Local federated training simulation
- Random Forest disease-risk model
- Digital twin feature snapshots
- Confounder-adjusted permutation importance
- Correlation-scaled counterfactual simulation
- Model cards and causal model cards

## Quick Start

From the project root:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\setup_backend.ps1
.\scripts\generate_artifacts.ps1
.\scripts\start_demo.ps1
```

Then open:

```text
Frontend:
http://localhost:3000

Backend docs:
http://localhost:8000/docs
```

## Generated Artifacts

TwinCausal generates local synthetic artifacts under:

```text
twincausal/data/synthetic
```

Key outputs:

- synthetic patient tables
- site-level split datasets
- federated model updates
- federated round history
- digital twin disease-risk outputs
- lifestyle causal summaries
- counterfactual simulation outputs
- disease-risk model card
- causal model card

Generated datasets and artifacts are intentionally ignored by git.

## Realistic Limitations

- The data is synthetic, not real clinical data.
- The federated learning layer is a local simulation, not a deployed multi-institution network.
- The digital twin model uses engineered snapshot/trend features, not a deep sequence model yet.
- The causal layer demonstrates causal-style adjustment and assumptions, but it is not clinical causal proof.
- Counterfactual simulations are illustrative and based on simplified effect scaling.
- Model metrics are useful for demo credibility, not medical validation.
interface.
