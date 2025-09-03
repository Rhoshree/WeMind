@echo off
echo ========================================
echo Testing Python AI Detector Script
echo ========================================
echo.

echo Step 1: Checking Python installation
python --version
if errorlevel 1 (
    echo ❌ Python not found
    echo Please install Python and try again
    pause
    exit /b 1
)
echo ✅ Python found

echo.
echo Step 2: Checking script exists
if not exist "AI_detector\AI detector\simple_ai_detector.py" (
    echo ❌ Python script not found
    echo Expected: AI_detector\AI detector\simple_ai_detector.py
    pause
    exit /b 1
)
echo ✅ Python script found

echo.
echo Step 3: Installing dependencies
cd "AI_detector\AI detector"
pip install Pillow numpy
cd ..\..

echo.
echo Step 4: Testing script with help
cd "AI_detector\AI detector"
python simple_ai_detector.py --help
cd ..\..

echo.
echo Step 5: Testing with a sample image
if exist "AI_detector\AI detector\test_images\sample_real.jpg" (
    echo Testing with sample image...
    cd "AI_detector\AI detector"
    python simple_ai_detector.py --analyze "test_images\sample_real.jpg"
    cd ..\..
) else (
    echo No sample image found, creating test image...
    echo Creating a simple test image...
    cd "AI_detector\AI detector"
    python -c "
import numpy as np
from PIL import Image
img = Image.fromarray(np.random.randint(0, 255, (100, 100, 3), dtype=np.uint8))
img.save('test_image.jpg')
print('Test image created')
"
    python simple_ai_detector.py --analyze "test_image.jpg"
    cd ..\..
)

echo.
echo ✅ Python script test completed
pause
