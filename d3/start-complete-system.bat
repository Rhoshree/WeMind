@echo off
echo ========================================
echo WeMind - Complete System Startup
echo ========================================
echo.

echo Step 1: Checking MongoDB Connection
echo ========================================
node test-mongodb.js
if errorlevel 1 (
    echo ❌ MongoDB connection failed!
    pause
    exit /b 1
)
echo ✅ MongoDB connection successful!
echo.

echo Step 2: Seeding Admin Users
echo ========================================
node seed-admin-users.js
if errorlevel 1 (
    echo ❌ Failed to seed admin users
    pause
    exit /b 1
)
echo ✅ Admin users created successfully!
echo.

echo Step 3: Testing Fake Account Detector
echo ========================================
cd fake_acc
python fake_account_analyzer.py --status
if errorlevel 1 (
    echo ❌ Fake account detector test failed
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✅ Fake account detector working!
echo.

echo Step 4: Starting Complete System Test Server
echo ========================================
echo.
echo This will start a test server that includes:
echo - MongoDB connection
echo - User authentication
echo - Fake account detection
echo - All API endpoints
echo.
echo Test credentials:
echo Username: admin1 or Email: admin1@wemind.com
echo Password: Admin1#Strong
echo.
echo Server will be available at: http://localhost:4000
echo.
echo Press Ctrl+C to stop the server when done
echo.

node test-complete-system.js
