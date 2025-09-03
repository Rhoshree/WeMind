@echo off
echo Setting up Fake Account Detection System...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo Python found. Installing dependencies...
echo.

REM Navigate to fake_acc directory
cd fake_acc

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

if errorlevel 1 (
    echo Failed to install Python dependencies
    echo Please check your Python installation and try again
    pause
    exit /b 1
)

echo.
echo Python dependencies installed successfully!
echo.

REM Test the fake account detector
echo Testing fake account detector...
python fake_account_analyzer.py --status

if errorlevel 1 (
    echo.
    echo Warning: Fake account detector test failed
    echo This might be due to missing model files
    echo.
) else (
    echo.
    echo Fake account detector is working!
    echo.
)

echo Setup complete!
echo.
echo Next steps:
echo 1. Make sure your Twitter API credentials are set up
echo 2. Start the main server with: npm start
echo 3. Access the admin dashboard and navigate to "Fake Account Detection"
echo.
pause
