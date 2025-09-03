@echo off
echo ========================================
echo Fixing Login 500 Error
echo ========================================
echo.

echo Step 1: Checking MongoDB Connection
echo ========================================
node test-mongodb.js
if errorlevel 1 (
    echo.
    echo ❌ MongoDB connection failed!
    echo.
    echo 🔧 Quick fixes to try:
    echo 1. Install MongoDB Community Edition
    echo 2. Start MongoDB service: net start MongoDB
    echo 3. Or use MongoDB Atlas (cloud database)
    echo.
    echo Would you like to continue with cloud MongoDB setup? (y/n)
    set /p choice=
    if /i "%choice%"=="y" (
        echo Please update MONGODB_URI in config.env with your MongoDB Atlas connection string
        echo Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truthguard
        pause
    ) else (
        echo Please install and start MongoDB, then run this script again.
        pause
        exit /b 1
    )
) else (
    echo ✅ MongoDB connection successful!
)

echo.
echo Step 2: Seeding Admin Users
echo ========================================
node seed-admin-users.js
if errorlevel 1 (
    echo ❌ Failed to seed admin users
    pause
    exit /b 1
)

echo.
echo Step 3: Testing Login Endpoint
echo ========================================
echo Starting test server to verify login works...
echo.
echo Test credentials:
echo Username: admin1 or Email: admin1@wemind.com
echo Password: Admin1#Strong
echo.
echo The test server will start on port 4000
echo You can test login in your browser at http://localhost:4000
echo.
echo Press Ctrl+C to stop the test server when done
echo.

node test-login.js
