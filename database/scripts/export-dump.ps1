<#
.SYNOPSIS
    Exports the webshop database to database/dump/webshop_dump.sql (exam deliverable).
.DESCRIPTION
    The dump file is written INSIDE the container and then copied out with "docker cp".
    Redirecting with ">" in Windows PowerShell 5.1 would save it as UTF-16 and break
    the accented characters, so this script never redirects the dump through PowerShell.
.EXAMPLE
    .\database\scripts\export-dump.ps1      (or: .\webshop.ps1 dump)
#>

$Container = 'webshop-db'
$TempFile  = '/tmp/webshop_dump.sql'
$DumpDir   = Join-Path (Split-Path $PSScriptRoot -Parent) 'dump'
$DumpFile  = Join-Path $DumpDir 'webshop_dump.sql'

function Stop-WithError([string]$Message) {
    Write-Host $Message -ForegroundColor Red
    exit 1
}

$running = docker inspect --format '{{.State.Running}}' $Container 2>$null
if ($running -ne 'true') {
    Stop-WithError "The $Container container is not running. Start it first: .\webshop.ps1 up"
}

New-Item -ItemType Directory -Path $DumpDir -Force | Out-Null

# The variables are expanded INSIDE the container, from its own environment (database/.env).
# MYSQL_PWD avoids the "password on the command line" warning.
docker exec $Container sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD exec mysqldump -uroot --databases $MYSQL_DATABASE --routines --triggers --single-transaction --hex-blob --default-character-set=utf8mb4 --result-file=/tmp/webshop_dump.sql'
if ($LASTEXITCODE -ne 0) { Stop-WithError 'mysqldump failed.' }

docker cp "${Container}:$TempFile" $DumpFile
if ($LASTEXITCODE -ne 0) { Stop-WithError 'Copying the dump out of the container failed.' }

docker exec $Container rm -f $TempFile

Write-Host 'Dump written to database/dump/webshop_dump.sql' -ForegroundColor Green
