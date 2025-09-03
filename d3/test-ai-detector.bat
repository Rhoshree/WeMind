@echo off
echo ========================================
echo Testing AI Image Detector
echo ========================================
echo.

echo Step 1: Testing Python Script
echo ========================================
cd "AI_detector\AI detector"
echo Testing simple AI detector...
python simple_ai_detector.py --help
if errorlevel 1 (
    echo ❌ Python script test failed
    echo Installing dependencies...
    pip install Pillow numpy
    python simple_ai_detector.py --help
) else (
    echo ✅ Python script working
)
cd ..\..

echo.
echo Step 2: Testing Node.js Service
echo ========================================
node -e "
const aiService = require('./aiDetectorService.js');
aiService.getDetectorStatus().then(status => {
    console.log('AI Detector Status:', JSON.stringify(status, null, 2));
}).catch(err => {
    console.error('Error:', err.message);
});
"

echo.
echo Step 3: Testing Image Upload Directory
echo ========================================
if not exist "uploads" mkdir uploads
echo ✅ Uploads directory ready

echo.
echo Step 4: Starting Test Server
echo ========================================
echo Starting server on port 4000...
echo Open http://localhost:4000 in your browser
echo Login with admin1 / Admin1#Strong
echo Go to AI Detector section and test image upload
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js
