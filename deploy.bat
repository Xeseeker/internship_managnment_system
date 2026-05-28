@echo off
REM Deploy script for Windows (Docker Desktop required)
REM This script builds and deploys the entire stack

echo 🚀 Starting deployment...

REM Check if .env exists
if not exist .env (
    echo ❌ Error: .env file not found
    echo Please create .env file using .env.example as template
    pause
    exit /b 1
)

echo 📦 Building Docker images...
docker-compose build
if %ERRORLEVEL% neq 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

echo 🗄️ Starting services...
docker-compose up -d
if %ERRORLEVEL% neq 0 (
    echo ❌ Failed to start services
    pause
    exit /b 1
)

echo ⏳ Waiting for PostgreSQL to be ready...
timeout /t 10 /nobreak

echo 🔄 Running database migrations...
docker-compose exec -T backend npx prisma migrate deploy
if %ERRORLEVEL% neq 0 (
    echo ⚠️  Warning: Database migration had issues
)

echo.
echo ✅ Deployment complete!
echo.
echo 📊 Services running:
echo    Backend:   http://localhost:3001
echo    Frontend:  http://localhost
echo    Database:  localhost:5432
echo.
echo View logs: docker-compose logs -f
echo Stop services: docker-compose down
echo.
pause
