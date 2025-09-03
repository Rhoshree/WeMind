@echo off
echo ========================================
echo Testing Threat Detection System
echo ========================================
echo.

echo Step 1: Testing VIP NLP Model
echo ========================================
cd vip_nlp_local
echo Testing VIP NLP model...
python run_model.py --mode simple
if errorlevel 1 (
    echo ❌ VIP NLP model test failed
    echo Installing dependencies...
    pip install -r requirements.txt
    python run_model.py --mode simple
) else (
    echo ✅ VIP NLP model working
)
cd ..

echo.
echo Step 2: Testing Node.js Dependencies
echo ========================================
echo Checking if all required packages are installed...
npm list express mongoose cors bcryptjs jsonwebtoken multer >nul 2>&1
if errorlevel 1 (
    echo Installing missing packages...
    npm install
) else (
    echo ✅ All packages installed
)

echo.
echo Step 3: Testing Threat Detection Service
echo ========================================
echo Testing threat detection service...
node -e "
const threatService = require('./threatDetectionService.js');
const vipService = require('./vipNlpService.js');

console.log('Testing VIP NLP service...');
vipService.getVipNlpStatus().then(status => {
    console.log('VIP NLP Status:', JSON.stringify(status, null, 2));
    
    console.log('Testing threat detection service...');
    const threatStatus = threatService.getThreatDetectionStatus();
    console.log('Threat Detection Status:', JSON.stringify(threatStatus, null, 2));
    
    console.log('✅ All services working correctly');
}).catch(err => {
    console.error('❌ Service test failed:', err.message);
});
"

echo.
echo Step 4: Starting Server for Testing
echo ========================================
echo The server will now start with threat detection enabled
echo Open http://localhost:4000 in your browser
echo Login with admin1 / Admin1#Strong
echo Go to Threats tab and test the threat detection system
echo.
echo Press Ctrl+C to stop when done
echo.

node server.js
