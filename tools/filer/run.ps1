# Run by the scheduled task "המשרד של עוזי - תיוק" three times a day (headless). See filer.py.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $here
& py -3.12 -I "$here\filer.py" *>> "$here\logs\task.log"