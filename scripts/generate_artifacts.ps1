Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ApiDir = Join-Path $Root "twincausal\apps\api"
$Python = Join-Path $ApiDir ".venv\Scripts\python.exe"

if (-not (Test-Path $Python)) {
    throw "API virtual environment not found. Run scripts\setup_backend.ps1 first."
}

Set-Location $ApiDir

Write-Host "Generating synthetic multi-site data..."
& $Python "..\..\packages\schemas\scripts\generate_synthetic_data.py"

Write-Host "Validating synthetic data..."
& $Python "..\..\packages\schemas\scripts\validate_synthetic_data.py"

Write-Host "Splitting synthetic data by federated site..."
& $Python "..\..\packages\schemas\scripts\split_synthetic_by_site.py"

Write-Host "Summarizing site-level data..."
& $Python "..\..\packages\schemas\scripts\summarize_site_data.py"

Write-Host "Running federated training simulation..."
$env:PYTHONPATH = "..\..\packages\federation"
& $Python "..\..\packages\federation\scripts\run_federated_simulation.py"

Write-Host "Training digital twin disease-risk model..."
$env:PYTHONPATH = "..\..\packages\ml\digital_twin"
& $Python "..\..\packages\ml\digital_twin\train_risk_model.py"

Write-Host "Running lifestyle causal analysis..."
$env:PYTHONPATH = "..\..\packages\ml\causal"
& $Python "..\..\packages\ml\causal\run_causal_analysis.py"

Write-Host "Running counterfactual lifestyle simulation..."
& $Python "..\..\packages\ml\causal\run_counterfactual_simulation.py"

Write-Host "Generating causal model card..."
& $Python "..\..\packages\ml\causal\generate_causal_model_card.py"

Write-Host "Generating disease-risk model card..."
$env:PYTHONPATH = "..\..\packages\ml\evaluation"
& $Python "..\..\packages\ml\evaluation\generate_model_card.py"

Write-Host "All TwinCausal demo artifacts generated successfully."
