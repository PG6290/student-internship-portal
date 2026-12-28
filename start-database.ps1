$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$serverDir = Join-Path $scriptDir "mariadb-server"
$zipPath = Join-Path $scriptDir "mariadb.zip"
$downloadUrl = "https://archive.mariadb.org/mariadb-10.11.8/winx64-packages/mariadb-10.11.8-winx64.zip"

Write-Host "Checking if MySQL/MariaDB is already running on port 3307..." -ForegroundColor Cyan

$testPort = Test-NetConnection -ComputerName 127.0.0.1 -Port 3307 -WarningAction SilentlyContinue
if ($testPort.TcpTestSucceeded) {
    Write-Host "MySQL/MariaDB is ALREADY running on port 3307!" -ForegroundColor Green
    exit 0
}

Write-Host "No active database found on port 3307." -ForegroundColor Yellow

if (-not (Test-Path $serverDir)) {
    Write-Host "Downloading portable MariaDB (zero-install MySQL compatible engine)..." -ForegroundColor Cyan
    Write-Host "URL: $downloadUrl"
    
    if (-not (Test-Path $zipPath)) {
        curl.exe -L -o $zipPath $downloadUrl
    }
    
    Write-Host "Extracting MariaDB package..." -ForegroundColor Cyan
    $tempExtract = Join-Path $scriptDir "mariadb_temp"
    Expand-Archive -Path $zipPath -DestinationPath $tempExtract -Force
    
    $extractedFolder = Get-ChildItem -Path $tempExtract -Directory | Select-Object -First 1
    Move-Item -Path $extractedFolder.FullName -Destination $serverDir
    Remove-Item -Path $tempExtract -Recurse -Force
    if (Test-Path $zipPath) { Remove-Item -Path $zipPath -Force }
    
    Write-Host "Initializing database data directory..." -ForegroundColor Cyan
    $installDb = Join-Path $serverDir "bin\mariadb-install-db.exe"
    & $installDb
    Write-Host "Database initialized." -ForegroundColor Green
}

$mysqld = Join-Path $serverDir "bin\mariadbd.exe"
Write-Host "Starting MySQL/MariaDB server on port 3307..." -ForegroundColor Green

Start-Process -FilePath $mysqld -ArgumentList "--console", "--port=3307" -WindowStyle Minimized

Start-Sleep -Seconds 3

$checkAgain = Test-NetConnection -ComputerName 127.0.0.1 -Port 3307 -WarningAction SilentlyContinue
if ($checkAgain.TcpTestSucceeded) {
    Write-Host "MySQL Server successfully started on 127.0.0.1:3307!" -ForegroundColor Green
} else {
    Write-Host "Database is initializing..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
}
