Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ApiDir = Join-Path $Root "twincausal\apps\api"
$WebDir = Join-Path $Root "twincausal\apps\web"
$Python = Join-Path $ApiDir ".venv\Scripts\python.exe"

if (-not (Test-Path $Python)) {
    throw "API virtual environment not found. Run scripts\setup_backend.ps1 first."
}

Write-Host "Checking backend Python syntax..."
Set-Location $ApiDir
& $Python -m py_compile app\main.py app\routers\causal.py app\routers\digital_twin.py app\routers\evaluation.py app\routers\federation.py app\routers\projects.py app\routers\schema.py app\routers\sites.py

Write-Host "Checking frontend lint and production build..."
Set-Location $WebDir
npm run lint
npm run build

Write-Host "Demo checks passed."
