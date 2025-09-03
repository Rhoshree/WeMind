# Quick Twitter Token Setup Guide

## Why You're Getting Sample Data
Your Twitter API token is **valid** but **rate limited**. The free Twitter API tier only allows 300 requests per 15 minutes, which gets exhausted quickly.

## Quick Solution: Get More Tokens

### Step 1: Go to Twitter Developer Portal
1. Visit: https://developer.twitter.com/
2. Sign in with your Twitter account

### Step 2: Create Additional Apps
1. Click "Create App" or "New Project"
2. Fill in app details:
   - **App Name**: WeMind-2, WeMind-3, etc.
   - **Description**: Social media monitoring app
   - **Website**: https://yourwebsite.com (or any valid URL)
3. Accept terms and create

### Step 3: Generate Bearer Tokens
For each app:
1. Go to "Keys and Tokens" tab
2. Click "Generate" under "Bearer Token"
3. Copy the token

### Step 4: Update config.env
Open `d3/config.env` and update:
```env
TWITTER_BEARER_TOKENS=token1,token2,token3,token4
```

Replace with your actual tokens (comma-separated, no spaces).

### Step 5: Restart Server
```bash
node server.js
```

## Expected Results
- **1 token**: 300 requests/15min = Limited data
- **3 tokens**: 900 requests/15min = Good coverage
- **5 tokens**: 1500 requests/15min = Excellent coverage

## Alternative: Wait for Rate Limit Reset
- Your current token will reset every 15 minutes
- The system will automatically retry
- You'll get real data when the limit resets

## Test Commands
```bash
# Check current status
node test-realtime.js

# Force real data collection
node force-real-data.js

# Get token setup guide
node get-more-tokens.js
```

## Dashboard Access
1. Start server: `node server.js`
2. Open: http://localhost:4000
3. Login as admin
4. Go to "Live Tweets" section
5. Click "Refresh Now"

The dashboard will show real Twitter data as soon as you have available API quota!
