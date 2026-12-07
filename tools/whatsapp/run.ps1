# Started at logon by the scheduled task "המשרד של עוזי - וואטסאפ" (headless, no window).
# Keeps the linked-device listener running; restarts it if it stops, except after "logged out" (exit 2).
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here
New-Item -ItemType Directory -Force "$here\logs" | Out-Null
while ($true) {
  & node index.mjs
  $code = $LASTEXITCODE
  "$(Get-Date -f s) node exited with $code" | Add-Content "$here\logs\collector.log" -Encoding utf8
  if ($code -eq 2) { break }
  Start-Sleep -Seconds 15
}