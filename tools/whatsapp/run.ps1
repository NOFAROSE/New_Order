# Started at logon by the scheduled task "המשרד של עוזי - וואטסאפ". Keeps the linked-device listener running.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here
& node index.mjs
exit $LASTEXITCODE