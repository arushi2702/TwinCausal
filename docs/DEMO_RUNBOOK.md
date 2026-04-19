# TwinCausal Live Demo Runbook

This runbook is the safest way to prepare and run the TwinCausal demo.

## 1. First-Time Setup

From the project root:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\setup_backend.ps1
```

Install frontend dependencies if needed:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj\twincausal\apps\web
npm install
```

## 2. Regenerate All Demo Artifacts

Run this whenever you want a clean synthetic-data pipeline:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj
.\scripts\generate_artifacts.ps1
```

This generates:

- Synthetic multi-site patient time-series data
- Site-level validation summary
- Federated model updates and round history
- Digital twin disease-risk outputs
- Lifestyle causal contributor outputs
- Counterfactual simulation outputs
- Disease-risk model card
- Causal model card

## 3. Start The Demo

Recommended:

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj
.\scripts\start_demo.ps1
```

This opens separate PowerShell windows for:

- FastAPI backend: `http://localhost:8000`
- Next.js frontend: `http://localhost:3000`

Manual alternative:

```powershell
.\scripts\start_api.ps1
.\scripts\start_web.ps1
```

## 4. Demo Path

1. Open `http://localhost:3000`.
2. Click `Launch Wow Demo` to show counterfactual simulation.
3. Open `Dashboard` to show live system readiness.
4. Open `Federation` to show multi-round training, dropout, and privacy story.
5. Open `Disease Risks` and search/select a patient.
6. Open the patient explorer to show risk, causal contributors, and counterfactuals for one patient.
7. Open `Lifestyle Causes` to show DAG, confounders, assumptions, and adjusted-vs-unadjusted signals.
8. Open `Model Card` to show evaluation, AUC, feature importance, and limitations.
9. Open `http://localhost:8000/docs` to prove the backend APIs are real.

## 5. Final Check Before Demo

```powershell
cd C:\Users\Arushi\Desktop\Important\healthproj
.\scripts\demo_check.ps1
```

## Troubleshooting

If API pages show offline:

```powershell
.\scripts\start_api.ps1
```

If frontend pages do not load:

```powershell
.\scripts\start_web.ps1
```

If generated artifacts are missing:

```powershell
.\scripts\generate_artifacts.ps1
```

If PowerShell blocks scripts:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
