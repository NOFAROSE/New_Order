# Hourly-ish job: transcribe new call recordings from the office Drive folder (local GPU, nothing uploaded).
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = 'G:\האחסון שלי\המשרד של עוזי\00 נכנסים\הקלטת שיחות'
$out  = 'G:\האחסון שלי\המשרד של עוזי\00 נכנסים\תמלולי שיחות'
New-Item -ItemType Directory -Force "$here\logs" | Out-Null
if (-not (Test-Path -LiteralPath $src)) { "$(Get-Date -f s) source missing" | Add-Content "$here\logs\run.log" -Encoding utf8; exit 0 }
$env:PYTHONIOENCODING = 'utf-8'
"=== $(Get-Date -f s)" | Add-Content "$here\logs\run.log" -Encoding utf8
& "$here\.venv\Scripts\python.exe" "$here\transcribe.py" $src --out $out 2>&1 | Add-Content "$here\logs\run.log" -Encoding utf8