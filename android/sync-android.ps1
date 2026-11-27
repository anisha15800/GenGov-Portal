# Sync built React web assets from ../frontend/dist into this Android project
$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$FrontendDir = Join-Path $RootDir "frontend"

Write-Host "Building frontend production bundle..." -ForegroundColor Cyan
Push-Location $FrontendDir
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Frontend Vite build failed." }

    Write-Host "Syncing assets and Capacitor plugins to android/..." -ForegroundColor Cyan
    npx cap sync android
    if ($LASTEXITCODE -ne 0) { throw "Capacitor sync failed." }
}
finally {
    Pop-Location
}

Write-Host "Done! Android project in android/ is synced with latest frontend build." -ForegroundColor Green

