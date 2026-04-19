Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ApiDir = Join-Path $Root "twincausal\apps\api"
$Python = Join-Path $ApiDir ".venv\Scripts\python.exe"

Set-Location $ApiDir

if (-not (Test-Path $Python)) {
    Write-Host "Creating API virtual environment..."
    python -m venv .venv
}

Write-Host "Installing API dependencies..."
& $Python -m pip install -r requirements.txt

Write-Host "Backend setup complete."
Write-Host "Python: $Python"
