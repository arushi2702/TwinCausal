# TwinCausal

TwinCausal is a synthetic healthcare AI research project that studies whether longitudinal patient data from multiple sites can be used to:

- identify patients with elevated disease risk
- understand which lifestyle patterns may be contributing to that risk
- compare healthier future scenarios through counterfactual planning

The project uses synthetic patient data only, not real medical records.

## What The Project Is Trying To Achieve

TwinCausal explores one central idea:

Can we connect prediction, explanation, and intervention planning in a privacy-conscious multi-site setting without pooling raw patient data into one central dataset?

To study that question, the system combines:

- federated learning simulation across synthetic healthcare sites
- digital twin style patient summaries built from time-series health trends
- disease-risk ranking
- lifestyle association analysis with adjustment logic
- counterfactual planning scenarios
- a research-summary web interface for presenting the findings

## What The Web App Shows

The frontend is structured like a research project summary rather than a generic dashboard.

Main sections:

- `/`
  Research summary, project goal, key findings, and one patient’s end-to-end story
- `/dashboard`
  Study design, system structure, and workflow across network, cohort, patient, and planning layers
- `/risks`
  Cohort explorer with patient queue, risk summaries, and links into full patient profiles
- `/patients/[patientId]`
  One patient case study from raised risk signal to projected intervention response
- `/causes`
  Cohort findings: adjusted lifestyle-risk relationships and interpretation limits
- `/simulations`
  Planning results: baseline versus projected changes under healthier scenarios
- `/federation`
  Federated network view: participating sites, rounds, privacy controls, and aggregated performance
- `/model-card`
  Evaluation summary: target-wise AUC, feature importance, intended use, and safety boundaries
- `http://localhost:8000/docs`
  FastAPI API documentation

## One Patient Story

A major part of the project is making the idea understandable through one relatable patient case.

The patient flow is:

1. A synthetic patient surfaces in the cohort because one disease-risk signal is elevated.
2. The patient profile shows the highest ranked disease risks.
3. The app highlights which lifestyle factors appear most associated with that profile.
4. The planning layer compares healthier scenarios such as improved activity, sleep/stress, or diet.
5. The interviewer can then see how the abstract modeling pipeline becomes a concrete patient story.

## System Flow

```text
Synthetic multi-site patient data
        |
        v
Schema validation and site split
        |
        v
Federated training simulation
        |
        v
Digital twin feature generation
        |
        v
Disease-risk scoring
        |
        v
Lifestyle association analysis
        |
        v
Counterfactual planning scenarios
        |
        v
FastAPI backend
        |
        v
Next.js research-summary interface
```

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

Current prototype methods:

- local federated training simulation
- disease-risk modeling from engineered patient trend features
- digital twin snapshot generation
- confounder-aware lifestyle signal analysis
- counterfactual scenario comparison
- model cards and causal model cards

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

TwinCausal generates synthetic outputs under:

```text
twincausal/data/synthetic
```

Important generated outputs include:

- synthetic patient tables
- site-level split datasets
- federated model summaries
- federated round history
- patient disease-risk outputs
- lifestyle association summaries
- counterfactual scenario outputs
- disease-risk model card
- causal model card

Generated artifacts are ignored by git by default.

## Current Limitations

- The data is synthetic, not clinical data.
- The federated layer is simulated locally, not deployed across real institutions.
- The digital twin layer currently uses engineered snapshot and trend features rather than a deeper sequence model.
- The lifestyle analysis layer supports interpretation and hypothesis generation, not clinical causal proof.
- Counterfactual scenarios are simplified planning approximations.
- The project is a research prototype, not a medical product.

## Why This Project Is Strong For Interviews

TwinCausal shows:

- full-stack product thinking
- healthcare AI framing
- federated-learning architecture
- time-series and patient-level modeling
- interpretable findings
- a coherent patient story that makes the system understandable

That combination makes it useful both as a technical project and as a research-style presentation.
