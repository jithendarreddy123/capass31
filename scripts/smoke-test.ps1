$ErrorActionPreference = "Stop"

$healthUrl = "http://localhost:5000/api/health"
$maxAttempts = 30

for ($attempt = 1; $attempt -le $maxAttempts; $attempt++) {
  try {
    $response = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 3
    if ($response.status -eq "ok") {
      Write-Host "API smoke test passed."
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 2
  }
}

Write-Error "API smoke test failed after $maxAttempts attempts."
