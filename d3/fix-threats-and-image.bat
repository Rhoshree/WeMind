@echo off
echo ========================================
echo Fixing Threats Tab and Image Upload
echo ========================================
echo.

echo Step 1: Creating uploads directory
if not exist "uploads" mkdir uploads
echo ✅ Uploads directory ready

echo Step 2: Testing AI Detector
cd "AI_detector\AI detector"
python ai_image_detector.py --help
if errorlevel 1 (
    echo ❌ AI detector test failed
    echo Installing dependencies...
    pip install -r requirements.txt
    python ai_image_detector.py --help
)
cd ..\..

echo Step 3: Testing Fake Account Detector
cd fake_acc
python fake_account_analyzer.py --status
cd ..

echo Step 4: Starting Fixed Server
echo.
echo The server will now start with all fixes applied
echo Press Ctrl+C to stop when done
echo.

node server.js
