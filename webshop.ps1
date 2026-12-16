<#
.SYNOPSIS
    Central control script for the WebShopProject containers: database, backend, frontend.
.DESCRIPTION
    Every part lives in its own folder with its own compose.yaml. The parts are connected
    through the shared Docker network "webshop-network", which this script creates.
    The start order matters (database -> backend -> frontend), so "up" starts one part,
    waits until its healthcheck reports "healthy", and only then starts the next one.
    Run ".\webshop.ps1 help" for the list of commands.
.EXAMPLE
    .\webshop.ps1                    # same as: .\webshop.ps1 up
.EXAMPLE
    .\webshop.ps1 logs backend
.EXAMPLE
    .\webshop.ps1 rebuild frontend
.EXAMPLE
    .\webshop.ps1 reset-db -Yes      # without the confirmation question
#>
param(
    [Parameter(Position = 0)]
    [ValidateSet('up', 'down', 'restart', 'status', 'logs', 'rebuild', 'check-db', 'reset-db', 'dump', 'help')]
    [string]$Command = 'up',

    [Parameter(Position = 1)]
    [ValidateSet('db', 'backend', 'frontend')]
    [string]$Part,

    # Skips the confirmation question of reset-db
    [switch]$Yes
)

$NetworkName = 'webshop-network'
$WaitTimeoutSeconds = 120

# Start order: the database must be ready before the backend, the backend before the frontend.
$PartOrder = @('db', 'backend', 'frontend')
$Folders = @{ db = 'database'; backend = 'backend'; frontend = 'frontend' }

# ---------------------------------------------------------------- helpers

function Get-Container([string]$Name) { "webshop-$Name" }

function Test-Buildable([string]$Name) { $Name -ne 'db' }

# The database uses an official image; backend and frontend need their own source code to build.
function Test-HasCode([string]$Name) {
    if (-not (Test-Buildable $Name)) { return $true }
    Test-Path (Join-Path $PSScriptRoot "$($Folders[$Name])\package.json")
}

function Write-Step([string]$Message) { Write-Host "==> $Message" -ForegroundColor Cyan }

function Write-Warn([string]$Message) { Write-Host "    $Message" -ForegroundColor Yellow }

function Stop-WithError([string]$Message) {
    Write-Host "ERROR: $Message" -ForegroundColor Red
    exit 1
}

function Invoke-Compose([string]$Name, [string[]]$ComposeArgs) {
    $composeFile = Join-Path $PSScriptRoot "$($Folders[$Name])\compose.yaml"
    docker compose -f $composeFile @ComposeArgs | Out-Host
    return ($LASTEXITCODE -eq 0)
}

# Reads KEY=value from a part's .env file (used to print the right URLs when ports were changed)
function Get-EnvValue([string]$Name, [string]$Key, [string]$Default) {
    $envFile = Join-Path $PSScriptRoot "$($Folders[$Name])\.env"
    if (Test-Path $envFile) {
        $line = Get-Content $envFile | Where-Object { $_ -match "^\s*$Key\s*=" } | Select-Object -Last 1
        if ($line) { return ($line -split '=', 2)[1].Trim() }
    }
    return $Default
}

function Assert-DockerRunning {
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Stop-WithError 'Docker is not installed. Install Docker Desktop: https://www.docker.com/products/docker-desktop/'
    }
    $null = docker info 2>&1
    if ($LASTEXITCODE -ne 0) { Stop-WithError 'Docker is not running. Please start Docker Desktop and try again.' }
}

function Initialize-EnvFiles {
    foreach ($name in $PartOrder) {
        $folder = Join-Path $PSScriptRoot $Folders[$name]
        $envFile = Join-Path $folder '.env'
        $example = Join-Path $folder '.env.example'
        if (-not (Test-Path $envFile) -and (Test-Path $example)) {
            Copy-Item $example $envFile
            Write-Warn "$($Folders[$name])/.env was missing - created it from .env.example (review the values!)"
        }
    }
}

function Initialize-Network {
    $null = docker network inspect $NetworkName 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Step "Creating Docker network $NetworkName"
        $null = docker network create $NetworkName
        if ($LASTEXITCODE -ne 0) { Stop-WithError "Could not create the Docker network $NetworkName." }
    }
}

function Initialize-Environment {
    Assert-DockerRunning
    Initialize-EnvFiles
    Initialize-Network
}

function Stop-WithLogs([string]$Name) {
    $container = Get-Container $Name
    Write-Host "ERROR: $Name did not become healthy within $WaitTimeoutSeconds seconds. Last log lines of ${container}:" -ForegroundColor Red
    docker logs --tail 50 $container
    exit 1
}

function Start-Part([string]$Name, [switch]$Recreate) {
    $composeArgs = @('up', '-d', '--wait', '--wait-timeout', "$WaitTimeoutSeconds")
    if ($Name -eq 'backend') {
        Test-BackendDatabase
    } elseif (Test-Buildable $Name) {
        $composeArgs += '--build'
    }
    if ($Recreate) { $composeArgs += '--force-recreate' }

    Write-Step "Starting $Name (waiting until it is healthy)"
    if (-not (Invoke-Compose $Name $composeArgs)) { Stop-WithLogs $Name }
}

function Update-DatabaseSchema {
    Write-Step 'Applying the database schema'
    if (-not (Invoke-Compose 'db' @('exec', '-T', 'db', 'sh', '/docker-entrypoint-initdb.d/tools/apply-schema.sh'))) {
        Stop-WithError 'Could not apply the database schema. Check the database logs and credentials.'
    }
}

function Test-BackendDatabase {
    Write-Step 'Checking the database with the backend configuration'
    if (-not (Invoke-Compose 'backend' @('run', '--rm', '--build', '--no-deps', '-T', 'backend', 'node', 'src/server.js', '--check-db'))) {
        Stop-WithError 'Backend database check failed. See the error above.'
    }
}

function Show-Urls([string[]]$StartedParts) {
    Write-Host ''
    Write-Host 'WebShopProject is running:' -ForegroundColor Green
    if ($StartedParts -contains 'frontend') {
        $port = Get-EnvValue 'frontend' 'FRONTEND_HOST_PORT' '3000'
        Write-Host "  Webshop             http://localhost:$port"
        Write-Host "  Sign in / register  http://localhost:$port/bejelentkezes"
        Write-Host "  Admin panel         http://localhost:$port/admin/products"
    }
    if ($StartedParts -contains 'backend') {
        $port = Get-EnvValue 'backend' 'BACKEND_HOST_PORT' '8080'
        Write-Host "  REST API            http://localhost:$port/api/v1"
        Write-Host "  API docs (Swagger)  http://localhost:$port/api/docs"
        Write-Host "  Health check        http://localhost:$port/api/health"
    }
    if ($StartedParts -contains 'db') {
        Write-Host "  MySQL               localhost:$(Get-EnvValue 'db' 'DB_HOST_PORT' '3307')"
        Write-Host "  phpMyAdmin          http://localhost:$(Get-EnvValue 'db' 'PMA_HOST_PORT' '8081')"
    }
}

function Assert-PartGiven([string]$Usage) {
    if (-not $Part) { Stop-WithError "Which part? Usage: .\webshop.ps1 $Usage db|backend|frontend" }
}

# ---------------------------------------------------------------- commands

function Invoke-Up {
    Initialize-Environment
    $started = @()
    foreach ($name in $PartOrder) {
        if (-not (Test-HasCode $name)) {
            Write-Warn "Skipping $name - $($Folders[$name])/package.json does not exist yet (no application code)."
            continue
        }
        Start-Part $name
        if ($name -eq 'db') { Update-DatabaseSchema }
        $started += $name
    }
    Show-Urls $started
}

function Invoke-Down {
    Initialize-Environment
    foreach ($name in $PartOrder[($PartOrder.Count - 1)..0]) {
        Write-Step "Stopping $name"
        if (-not (Invoke-Compose $name @('down'))) { Stop-WithError "Stopping $name failed." }
    }
}

function Invoke-Status {
    Assert-DockerRunning
    docker ps -a --filter 'name=webshop-' --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
}

function Invoke-Logs {
    Assert-PartGiven 'logs'
    Assert-DockerRunning
    docker logs -f --tail 100 (Get-Container $Part)
}

function Invoke-Rebuild {
    Assert-PartGiven 'rebuild'
    if (-not (Test-HasCode $Part)) {
        Stop-WithError "$($Folders[$Part])/package.json does not exist yet - there is nothing to build."
    }
    Initialize-Environment
    if ($Part -eq 'backend') { Update-DatabaseSchema }
    Start-Part $Part -Recreate
}

function Invoke-ResetDb {
    if (-not $Yes) {
        Write-Host 'This DELETES all data in the database volume and recreates it from database/init/*.sql.' -ForegroundColor Yellow
        $answer = Read-Host "Type 'yes' to continue"
        if ($answer -ne 'yes') {
            Write-Host 'Cancelled.'
            return
        }
    }
    Initialize-Environment
    Write-Step 'Removing the database container and its volume'
    if (-not (Invoke-Compose 'db' @('down', '--volumes'))) { Stop-WithError 'Removing the database failed.' }
    Start-Part 'db'
    Write-Host 'The database was recreated from the init scripts.' -ForegroundColor Green
}

function Invoke-Dump {
    Assert-DockerRunning
    & (Join-Path $PSScriptRoot 'database\scripts\export-dump.ps1')
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

function Invoke-CheckDb {
    if (-not (Test-HasCode 'backend')) { Stop-WithError 'The backend is required to check its database.' }
    Initialize-Environment
    Test-BackendDatabase
}

function Show-Help {
    Write-Host @'
Usage: .\webshop.ps1 [command] [part]

Commands:
  up                start everything in order: db -> backend -> frontend (default)
  down              stop and remove the containers (data in volumes is kept)
  restart           down + up
  status            list the containers and their health
  logs <part>       follow the logs of db, backend or frontend
  rebuild <part>    rebuild the image of one part and restart it (after code changes)
  check-db          check the running database with the backend configuration
  reset-db [-Yes]   DELETE the database volume and recreate it from database/init/*.sql
  dump              export the database to database/dump/webshop_dump.sql
  help              show this text
'@
}

# ---------------------------------------------------------------- main

switch ($Command) {
    'up'       { Invoke-Up }
    'down'     { Invoke-Down }
    'restart'  { Invoke-Down; Invoke-Up }
    'status'   { Invoke-Status }
    'logs'     { Invoke-Logs }
    'rebuild'  { Invoke-Rebuild }
    'check-db' { Invoke-CheckDb }
    'reset-db' { Invoke-ResetDb }
    'dump'     { Invoke-Dump }
    'help'     { Show-Help }
}
