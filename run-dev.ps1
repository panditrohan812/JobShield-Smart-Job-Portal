if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Error "Node.js / npm was not found on your system PATH. Please install Node.js and ensure it is added to PATH."
  exit 1
}

Write-Host "Starting JobShield frontend development server..." -ForegroundColor Cyan
npm run dev
