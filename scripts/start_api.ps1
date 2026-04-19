Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ApiDir = Join-Path $Root "twincausal\apps\api"
$Python = Join-Path $ApiDir ".venv\Scripts\python.exe"

if (-not (Test-Path $Python)) {
    throw "API virtual environment not found. Run scripts\setup_backend.ps1 first."
}

Set-Location $ApiDir
& $Python -m uvicorn app.main:app --reload --port 8000
