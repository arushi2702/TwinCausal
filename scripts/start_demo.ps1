Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ApiScript = Join-Path $Root "scripts\start_api.ps1"
$WebScript = Join-Path $Root "scripts\start_web.ps1"

Write-Host "Starting TwinCausal API and web app in separate PowerShell windows..."

Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$ApiScript`""
Start-Sleep -Seconds 3
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$WebScript`""

Write-Host "API: http://localhost:8000/docs"
Write-Host "Web: http://localhost:3000"
Write-Host "Recommended demo entry: http://localhost:3000/dashboard"
