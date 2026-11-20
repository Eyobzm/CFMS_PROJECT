# CFMS local API verification script (Windows PowerShell)
# Usage: .\scripts\verify-local.ps1
# Requires backend running at http://127.0.0.1:8000

$base = "http://127.0.0.1:8000"
$failed = 0

function Test-Endpoint {
    param($Name, $ScriptBlock)
    try {
        & $ScriptBlock
        Write-Host "[OK] $Name" -ForegroundColor Green
    } catch {
        Write-Host "[FAIL] $Name - $($_.Exception.Message)" -ForegroundColor Red
        $script:failed++
    }
}

Write-Host "`nCFMS Local Verification`n" -ForegroundColor Cyan

Test-Endpoint "Health check" {
    $h = Invoke-RestMethod "$base/health"
    if ($h.database -ne "ok") { throw "database status: $($h.database)" }
}

Test-Endpoint "Public stats" {
    $s = Invoke-RestMethod "$base/api/v1/public/stats"
    if ($s.total_machinery -lt 1) { throw "no machinery in database" }
}

Test-Endpoint "Login (EMP-001)" {
    $body = '{"employee_number":"EMP-001","password":"cfms2026"}'
    $r = Invoke-RestMethod -Uri "$base/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json"
    if (-not $r.access_token) { throw "no token returned" }
    $script:token = $r.access_token
}

Test-Endpoint "Dashboard summary (auth)" {
    $headers = @{ Authorization = "Bearer $script:token" }
    Invoke-RestMethod -Uri "$base/api/v1/dashboard/summary" -Headers $headers | Out-Null
}

Test-Endpoint "Public machinery catalog" {
    Invoke-RestMethod -Uri ($base + '/api/v1/public/machinery?page=1&page_size=3') | Out-Null
}

Write-Host ""
if ($failed -eq 0) {
    Write-Host "All checks passed. Frontend: npm run dev -> http://localhost:5173/staff-login" -ForegroundColor Green
} else {
    Write-Host "$failed check(s) failed. Start backend: cd cfms/backend; uvicorn main:app --reload --port 8000" -ForegroundColor Yellow
    exit 1
}
