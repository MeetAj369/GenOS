# Safe local setup script for GenOS PostgreSQL credentials
# Prompts with hidden password entry and writes M:\Projects\GenOS\server\.env without echoing secrets.

$ErrorActionPreference = 'Stop'

Write-Host "=== GenOS PostgreSQL Configuration ===" -ForegroundColor Cyan
$pgHost = Read-Host "PostgreSQL Host (default: 127.0.0.1)"
if ([string]::IsNullOrWhiteSpace($pgHost)) { $pgHost = "127.0.0.1" }

$pgPort = Read-Host "PostgreSQL Port (default: 5432)"
if ([string]::IsNullOrWhiteSpace($pgPort)) { $pgPort = "5432" }

$pgUser = Read-Host "PostgreSQL Username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($pgUser)) { $pgUser = "postgres" }

$pgDb = Read-Host "Database Name (default: genos — created automatically if missing)"
if ([string]::IsNullOrWhiteSpace($pgDb)) { $pgDb = "genos" }

$secPwd = Read-Host "PostgreSQL Password (input hidden)" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPwd)
try {
  $plainPwd = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
} finally {
  [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

$encodedPwd = [System.Uri]::EscapeDataString($plainPwd)
$dbUrl = "postgresql://${pgUser}:${encodedPwd}@${pgHost}:${pgPort}/${pgDb}"
$envPath = Join-Path $PSScriptRoot "..\.env"

$lines = @(
  "PORT=5000",
  "JWT_SECRET=$([Guid]::NewGuid().ToString('N'))$([Guid]::NewGuid().ToString('N'))",
  "DATABASE_URL=$dbUrl",
  "REQUIRE_POSTGRES=true"
)
Set-Content -Path $envPath -Value $lines -Encoding UTF8

Write-Host "Saved configuration to server/.env. Testing PostgreSQL connection and seeding database..." -ForegroundColor Green
Push-Location (Join-Path $PSScriptRoot "..")
try {
  npm.cmd run seed
} finally {
  Pop-Location
}
