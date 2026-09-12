param(
  [switch]$Stop,
  [switch]$Watch
)

$pidFile = "$env:TEMP\ef-site-db-tunnel.pid"
$supPidFile = "$env:TEMP\ef-site-db-tunnel-sup.pid"

function Test-Port {
  [bool](Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue)
}

if ($Stop) {
  foreach ($f in @($supPidFile, $pidFile)) {
    if (Test-Path $f) {
      $p = Get-Content $f
      Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
      Remove-Item $f -ErrorAction SilentlyContinue
      Write-Host "Killed PID $p ($f)"
    }
  }
  Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" |
    Where-Object { $_.CommandLine -match '5432:localhost:5432' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; Write-Host "Killed ssh $($_.ProcessId)" }
  exit 0
}

if ($Watch) {
  Set-Content -Path $supPidFile -Value $PID
  while ($true) {
    if (-not (Test-Port)) {
      $stale = $null
      if (Test-Path $pidFile) { $stale = Get-Content $pidFile }
      if ($stale) { Stop-Process -Id $stale -Force -ErrorAction SilentlyContinue }
      $proc = Start-Process -FilePath "ssh" -ArgumentList `
        '-N', '-o', 'ServerAliveInterval=30', '-o', 'ServerAliveCountMax=3',
        '-o', 'ExitOnForwardFailure=yes', '-L', '5432:localhost:5432', 'oci-a1' `
        -WindowStyle Hidden -PassThru
      Set-Content -Path $pidFile -Value $proc.Id
      Write-Host "$(Get-Date -Format HH:mm:ss) tunnel restarted (PID $($proc.Id))"
      Start-Sleep -Seconds 4
    }
    Start-Sleep -Seconds 15
  }
  exit 0
}

if (Test-Port) {
  Write-Host "Tunnel already up: localhost:5432 -> oci-a1:5432"
  exit 0
}

Start-Process -FilePath "powershell" -ArgumentList `
  '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSCommandPath", '-Watch' `
  -WindowStyle Hidden | Out-Null

$ok = $false
for ($i = 0; $i -lt 12; $i++) {
  Start-Sleep -Seconds 1
  if (Test-Port) { $ok = $true; break }
}
if ($ok) {
  Write-Host "Tunnel up (supervised, auto-restarts on drop): localhost:5432 -> oci-a1:5432"
} else {
  Write-Host "Tunnel failed to start; check 'ssh oci-a1' manually"
  & powershell -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath -Stop
}
