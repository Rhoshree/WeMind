@echo off
echo ========================================
echo Fixing MongoDB Atlas Connection
echo ========================================
echo.

echo Current MongoDB URI in config.env:
echo.
type config.env | findstr MONGODB_URI
echo.

echo ⚠️  ISSUE DETECTED: The connection string contains placeholder text
echo.
echo The connection string shows: <Rohitha> which should be your actual password
echo.

echo 🔧 To fix this:
echo 1. Go to https://cloud.mongodb.com
echo 2. Sign in to your MongoDB Atlas account
echo 3. Click on your cluster (Cluster01)
echo 4. Click "Connect"
echo 5. Choose "Connect your application"
echo 6. Copy the connection string
echo 7. Replace <password> with your actual database password
echo 8. Replace <dbname> with "truthguard"
echo.

echo Example of correct format:
echo mongodb+srv://Rohitha:YOUR_ACTUAL_PASSWORD@cluster01.ttkpc7k.mongodb.net/truthguard?retryWrites=true^&w=majority
echo.

echo Would you like to:
echo 1. Run the interactive setup script
echo 2. Manually edit config.env
echo 3. Test current connection (will likely fail)
echo.

set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" (
    echo.
    echo Running interactive setup...
    node setup-mongodb-atlas.js
) else if "%choice%"=="2" (
    echo.
    echo Opening config.env for manual editing...
    notepad config.env
    echo.
    echo After editing, run: node test-mongodb.js
) else if "%choice%"=="3" (
    echo.
    echo Testing current connection...
    node test-mongodb.js
) else (
    echo Invalid choice. Please run the script again.
)

echo.
pause
