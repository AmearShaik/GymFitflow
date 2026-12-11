# FitFlow Local Launcher (Windows PowerShell)
# Use this script from Windows Terminal, PowerShell, or double-click start-fitflow.cmd
# if an IDE integrated terminal is blocked by Windows Application Control (node-pty).

$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$skipDb = "true"

Write-Host "=== FitFlow Ecosystem Launcher ===" -ForegroundColor Green

try {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[1/3] Starting PostgreSQL & Redis via Docker Compose..." -ForegroundColor Cyan
        Push-Location "$root\backend"
        docker compose up -d postgres redis
        npx prisma migrate deploy
        Pop-Location
        $skipDb = "false"
    } else {
        Write-Host "[1/3] Docker daemon not running. Booting backend with SKIP_DB_CONNECT_ON_BOOT=true." -ForegroundColor Yellow
    }
} catch {
    Write-Host "[1/3] Docker unavailable. Booting backend with SKIP_DB_CONNECT_ON_BOOT=true." -ForegroundColor Yellow
}

Write-Host "[2/3] Building & starting FitFlow Backend (http://localhost:4000/api/v1/docs)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; `$env:SKIP_DB_CONNECT_ON_BOOT='$skipDb'; npm run build; npm run start:prod"

Write-Host "[3/3] Starting FitFlow Frontend (http://localhost:3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend\web'; npm run dev"

Write-Host "`nLaunched both servers in separate PowerShell windows." -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000"
Write-Host "  Backend:  http://localhost:4000/api/v1/health/live"
Write-Host "  Swagger:  http://localhost:4000/api/v1/docs"
