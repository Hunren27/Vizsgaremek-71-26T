<#
.SYNOPSIS
    Loads an SQL dump into the running webshop-db container.
.DESCRIPTION
    The file is copied INTO the container with "docker cp" and imported there.
    Piping it through PowerShell (Get-Content | docker exec) could change its encoding.
.PARAMETER DumpFile
    Path of the dump. Default: database/dump/webshop_dump.sql
.EXAMPLE
    .\database\scripts\import-dump.ps1
    .\database\scripts\import-dump.ps1 -DumpFile C:\backup\old_dump.sql
#>
param(
    [string]$DumpFile = (Join-Path (Split-Path $PSScriptRoot -Parent) 'dump\webshop_dump.sql')
)

$Container = 'webshop-db'
$TempFile  = '/tmp/import.sql'

function Stop-WithError([string]$Message) {
    Write-Host $Message -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $DumpFile)) { Stop-WithError "Dump file not found: $DumpFile" }

$running = docker inspect --format '{{.State.Running}}' $Container 2>$null
if ($running -ne 'true') {
    Stop-WithError "The $Container container is not running. Start it first: .\webshop.ps1 up"
}

docker cp $DumpFile "${Container}:$TempFile"
if ($LASTEXITCODE -ne 0) { Stop-WithError 'Copying the dump into the container failed.' }

# The mysql client inside the container defaults to latin1, so the character set is given explicitly
docker exec $Container sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD mysql -uroot --default-character-set=utf8mb4 < /tmp/import.sql'
$importExitCode = $LASTEXITCODE
docker exec $Container rm -f $TempFile
if ($importExitCode -ne 0) { Stop-WithError 'Import failed.' }

Write-Host "Import finished: $DumpFile" -ForegroundColor Green
