# Troubleshooting Guide

## Common Issues and Solutions

### 1. "Missing script: dev" or "Missing script: start" Error

**Problem**: npm cannot find the start or dev scripts in package.json

**Solutions**:
1. **Check your current directory**: Make sure you're in the `d3` folder when running npm commands
   ```bash
   cd /path/to/your/project/d3
   ```

2. **Verify package.json exists**: The file should be in the d3 directory
   ```bash
   dir package.json
   ```

3. **Reinstall dependencies**: Sometimes node_modules gets corrupted
   ```bash
   rm -rf node_modules
   npm install
   ```

4. **Use the provided batch scripts**: Run `start-server.bat` or `test-npm.bat` from the d3 directory

### 2. Server Won't Start

**Problem**: Server fails to start or shows errors

**Solutions**:
1. **Check if port is in use**: The server uses port 4000 by default
   ```bash
   netstat -ano | findstr :4000
   ```

2. **Check MongoDB connection**: Make sure MongoDB is running
   ```bash
   # Start MongoDB (if installed locally)
   mongod
   ```

3. **Check environment variables**: Verify config.env file exists and has correct values

### 3. Python Dependencies Issues

**Problem**: Python modules not found or import errors

**Solutions**:
1. **Install Python dependencies**:
   ```bash
   cd fake_acc
   pip install -r requirements.txt
   ```

2. **Check Python version**: Ensure you have Python 3.8+
   ```bash
   python --version
   ```

3. **Use virtual environment** (recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

### 4. Image Upload Not Working

**Problem**: Images not uploading or no errors shown

**Solutions**:
1. **Check uploads directory**: Ensure the uploads folder exists and is writable
2. **Check file size**: Large files might be rejected
3. **Check browser console**: Look for JavaScript errors
4. **Use the test server**: Run `test-image-upload.js` to isolate the issue

### 5. Twitter API Issues

**Problem**: Twitter integration not working

**Solutions**:
1. **Check API credentials**: Verify all Twitter API keys are set in config.env
2. **Check rate limits**: Twitter API has rate limits
3. **Verify API access**: Ensure your Twitter app has the required permissions

## Quick Fix Commands

### Windows (PowerShell/Command Prompt)
```bash
# Navigate to correct directory
cd C:\Users\Dell\Downloads\ui3_1\ui3\d3

# Clean install
rmdir /s node_modules
npm install

# Start server
npm start
```

### Test Individual Components
```bash
# Test npm setup
test-npm.bat

# Test image upload
node test-image-upload.js

# Test fake account detection
cd fake_acc
python fake_account_analyzer.py --status
```

## Environment Setup Checklist

- [ ] Node.js installed (v14+)
- [ ] Python installed (v3.8+)
- [ ] MongoDB running (or MongoDB Atlas connection)
- [ ] All dependencies installed (`npm install` + `pip install -r requirements.txt`)
- [ ] config.env file configured
- [ ] Twitter API credentials set (optional)
- [ ] Running from correct directory (d3 folder)

## Getting Help

If you're still experiencing issues:

1. Check the console output for specific error messages
2. Verify all files are in the correct locations
3. Ensure you're running commands from the d3 directory
4. Try the test scripts provided (`test-npm.bat`, `test-image-upload.js`)
5. Check the README files for detailed setup instructions
