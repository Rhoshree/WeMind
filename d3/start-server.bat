@echo off
echo ========================================
echo Starting WeMind Server
echo ========================================
echo.

REM Ensure we're in the correct directory
cd /d "%~dp0"

REM Check if we're in the right directory (should contain package.json)
if not exist "package.json" (
    echo ERROR: package.json not found. Please run this script from the d3 directory.
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo Starting server...
echo Server will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

npm start
