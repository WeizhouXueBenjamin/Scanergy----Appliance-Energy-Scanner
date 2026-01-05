<#
Runs backend pytest then frontend Playwright tests.
Enhancements:
- Detect and prefer repo-root .venv if present, else backend/.venv, else uv, else system python
- Propagate non-zero exit codes from backend/frontend to stop the pipeline
- Make Playwright browser install robust across OS (fallback if --with-deps fails)
#>
param(
    [switch]$SkipFrontend,
    # Run Playwright against deployed site instead of local dev server
    [switch]$UseRemote
)

$ErrorActionPreference = 'Stop'

$repoRoot    = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backendDir  = Join-Path $repoRoot 'backend'
$frontendDir = Join-Path $repoRoot 'frontend'

Write-Host "Running backend tests..." -ForegroundColor Cyan
Push-Location $backendDir
$backendExit = 0
try {
    $rootVenvPython    = Join-Path $repoRoot   '.venv/Scripts/python.exe'
    $backendVenvPython = Join-Path $backendDir '.venv/Scripts/python.exe'

    if (Test-Path $rootVenvPython) {
        & $rootVenvPython -m pytest -q
    } elseif (Test-Path $backendVenvPython) {
        & $backendVenvPython -m pytest -q
    } elseif (Get-Command uv -ErrorAction SilentlyContinue) {
        uv run -q pytest -q
    } else {
        python -m pytest -q
    }
    $backendExit = $LASTEXITCODE
} finally {
    Pop-Location
}
if ($backendExit -ne 0) { exit $backendExit }

if ($SkipFrontend) { exit 0 }

Write-Host "Running frontend Playwright tests..." -ForegroundColor Cyan
Push-Location $frontendDir
$frontendExit = 0
$backendProc = $null
try {
    if (-not (Test-Path 'node_modules')) {
        Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
        npm ci
        if ($LASTEXITCODE -ne 0) { $frontendExit = $LASTEXITCODE; return }
    }

    # Ensure browsers are installed for Playwright (fallback if --with-deps not supported)
    npx playwright install --with-deps
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Retrying Playwright install without --with-deps..." -ForegroundColor Yellow
        npx playwright install
        if ($LASTEXITCODE -ne 0) { $frontendExit = $LASTEXITCODE; return }
    }

    if ($UseRemote) {
        Write-Host "Running Playwright against remote environment..." -ForegroundColor Cyan
        $env:PLAYWRIGHT_USE_REMOTE = '1'
        if (-not $env:PLAYWRIGHT_BASE_URL) {
            # default to deployed frontend if not provided by caller
            $env:PLAYWRIGHT_BASE_URL = 'http://3.106.34.76:5173'
        }
        npx playwright test
        $frontendExit = $LASTEXITCODE
        return
    }

    # Local mode: start backend API for E2E
    Write-Host "Starting local backend API for E2E..." -ForegroundColor Cyan
    $rootVenvPython    = Join-Path $repoRoot   '.venv/Scripts/python.exe'
    $backendVenvPython = Join-Path $backendDir '.venv/Scripts/python.exe'
    $pythonExe = $null
    if (Test-Path $rootVenvPython) { $pythonExe = $rootVenvPython }
    elseif (Test-Path $backendVenvPython) { $pythonExe = $backendVenvPython }
    else { $pythonExe = (Get-Command python).Source }

    if (-not $pythonExe) { throw "Python not found for starting backend." }

    $backendArgs = @('-m','uvicorn','app.main:app','--app-dir', (Resolve-Path $backendDir).Path,'--host','127.0.0.1','--port','8000')
    $backendProc = Start-Process -FilePath $pythonExe -ArgumentList $backendArgs -PassThru -WindowStyle Hidden

    # Wait for API to become ready
    $apiHealthy = $false
    for ($i=0; $i -lt 60; $i++) {
        try {
            $res = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8000/docs' -TimeoutSec 3
            if ($res.StatusCode -eq 200) { $apiHealthy = $true; break }
        } catch { Start-Sleep -Seconds 1 }
    }
    if (-not $apiHealthy) { throw "Backend API did not become ready at http://127.0.0.1:8000" }

    # Seed FIRST_SUPERUSER into the local database using backend's init script
    Write-Host "Seeding FIRST_SUPERUSER in local DB..." -ForegroundColor Cyan
    try {
        Push-Location $backendDir
        & $pythonExe -m app.initial_data
        $seedExit = $LASTEXITCODE
        Pop-Location
        if ($seedExit -ne 0) { throw "Seeding initial data failed (exit $seedExit)." }
    } catch {
        Write-Warning "Local database not reachable or migrations missing. Falling back to remote E2E tests. ($_)"
        if ($backendProc -ne $null) { try { Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue } catch {} }
        $env:PLAYWRIGHT_USE_REMOTE = '1'
        if (-not $env:PLAYWRIGHT_BASE_URL) { $env:PLAYWRIGHT_BASE_URL = 'http://3.106.34.76:5173' }
        npx playwright test
        $frontendExit = $LASTEXITCODE
        return
    }

    # Point Playwright to localhost to auto-start Vite dev server
    $env:PLAYWRIGHT_BASE_URL = 'http://localhost:5173'

    # Run tests
    npx playwright test
    $frontendExit = $LASTEXITCODE
} finally {
    if ($backendProc -ne $null) {
        try { Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue } catch {}
    }
    Pop-Location
}
exit $frontendExit
