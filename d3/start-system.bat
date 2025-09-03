@echo off
echo ========================================
echo WeMind - AI-Powered Misinformation Detection
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://python.org/
    pause
    exit /b 1
)

echo Checking system requirements...
echo ✓ Node.js found
echo ✓ Python found
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install Node.js dependencies
        pause
        exit /b 1
    )
    echo ✓ Node.js dependencies installed
) else (
    echo ✓ Node.js dependencies already installed
)

REM Check if Python dependencies are installed
echo.
echo Checking Python dependencies...
cd fake_acc
python -c "import torch, transformers, tweepy" >nul 2>&1
if errorlevel 1 (
    echo Installing Python dependencies...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ERROR: Failed to install Python dependencies
        echo Please check your Python installation
        cd ..
        pause
        exit /b 1
    )
    echo ✓ Python dependencies installed
) else (
    echo ✓ Python dependencies already installed
)
cd ..

echo.
echo ========================================
echo System Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Set up your Twitter API credentials (optional)
echo 2. Start the server
echo 3. Access the admin dashboard
echo.
echo Starting server...
echo.

REM Start the server
npm start
