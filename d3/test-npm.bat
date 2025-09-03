@echo off
echo ========================================
echo Testing NPM Setup
echo ========================================
echo.

echo Current directory: %CD%
echo.

if exist "package.json" (
    echo ✓ package.json found
    echo.
    echo Package.json contents:
    type package.json
    echo.
    echo Testing npm commands...
    echo.
    npm run
    echo.
    echo Testing npm start...
    echo (This will start the server - press Ctrl+C to stop)
    npm start
) else (
    echo ✗ package.json not found
    echo.
    echo Directory contents:
    dir
    echo.
    echo Please run this script from the d3 directory
    pause
)
