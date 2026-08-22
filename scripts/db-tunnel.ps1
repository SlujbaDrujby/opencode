param(
  [switch]$Stop
)

$pidFile = "$env:TEMP\ef-site-db-tunnel.pid"

if ($Stop) {
  if (Test-Path $pidFile) {
    $tunnelPid = Get-Content $pidFile
    Stop-Process -Id $tunnelPid -Force -ErrorAction SilentlyContinue
    Remove-Item $pidFile -ErrorAction SilentlyContinue
    Write-Host "Tunnel stopped (PID $tunnelPid)"
  } else {
    Write-Host "No tunnel pid file found"
  }
  exit 0
}

$existing = Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Port 5432 is already in use (PID $($existing[0].OwningProcess)) - tunnel likely running"
  exit 0
}

$proc = Start-Process -FilePath "ssh" -ArgumentList '-N', '-L', '5432:localhost:5432', 'oci-a1' -WindowStyle Hidden -PassThru
Set-Content -Path $pidFile -Value $proc.Id
Start-Sleep -Seconds 3

if (Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue) {
  Write-Host "Tunnel up: localhost:5432 -> oci-a1:5432 (PID $($proc.Id))"
} else {
  Write-Host "Tunnel failed to start"
}
