@echo off
echo ========================================
echo Debugging Login 500 Error
echo ========================================
echo.

echo Step 1: Testing MongoDB Connection
echo ========================================
node test-mongodb.js
echo.

if errorlevel 1 (
    echo ❌ MongoDB test failed. Please fix MongoDB connection first.
    echo.
    echo Solutions:
    echo 1. Install MongoDB: https://www.mongodb.com/try/download/community
    echo 2. Start MongoDB: mongod
    echo 3. Or use MongoDB Atlas (cloud) and update MONGODB_URI in config.env
    pause
    exit /b 1
)

echo.
echo Step 2: Testing Login Endpoint
echo ========================================
echo Starting test server...
echo.
echo The test server will start on port 4000
echo You can test the login endpoint manually or check the console output
echo.
echo Press Ctrl+C to stop the test server when done
echo.

node test-login.js
