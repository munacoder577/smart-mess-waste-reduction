param(
  [switch]$UseDocker
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Error "Node.js is not installed. Install from https://nodejs.org/ and retry." }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Write-Error "npm is not available. Ensure Node.js installation added npm to PATH." }

Push-Location "$PSScriptRoot\.."

if (-not (Test-Path "backend/.env")) { Copy-Item "backend/.env.example" "backend/.env" }
if (-not (Test-Path "apps/student/.env")) { Copy-Item "apps/student/.env.example" "apps/student/.env" }
if (-not (Test-Path "apps/admin/.env")) { Copy-Item "apps/admin/.env.example" "apps/admin/.env" }

npm install

if ($UseDocker) {
  docker compose up -d db
  (Get-Content "backend/.env") | ForEach-Object {
    if ($_ -match "^DATABASE_URL=") { "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/messdb?schema=public" } else { $_ }
  } | Set-Content "backend/.env"
}

npm run -w backend prisma:generate
npm run -w backend prisma:push
npm run -w backend seed

Write-Output "Setup complete. Start dev servers with: npm run dev"

Pop-Location
