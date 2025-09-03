# Twitter API Setup Guide

## Current Status
Your Twitter API token is **valid** but you're hitting **rate limits** (429 errors). This is normal for the free Twitter API tier.

## Solutions

### Option 1: Wait for Rate Limit Reset
- Twitter API v2 free tier has a 300 requests per 15-minute window limit
- Your current token will reset automatically
- Check rate limit status in the dashboard

### Option 2: Get More Twitter API Tokens (Recommended)
To handle more requests, you can get additional Bearer tokens:

1. **Go to Twitter Developer Portal**: https://developer.twitter.com/
2. **Create a new App** (or use existing one)
3. **Generate Bearer Token** in the "Keys and Tokens" section
4. **Add to config.env**:

```env
# Multiple tokens (comma-separated)
TWITTER_BEARER_TOKENS=token1,token2,token3,token4
```

### Option 3: Upgrade to Twitter API Pro
- Twitter API Pro ($100/month) has higher rate limits
- 10,000 requests per month vs 300 per 15 minutes

## Current Configuration
Your `config.env` has:
- ✅ Valid Bearer token
- ✅ Proper queries configured
- ✅ Round-robin token rotation implemented

## Testing Commands

```bash
# Test Twitter API connectivity
node test-twitter-api.js

# Test full system
node test-system.js

# Check rate limit status (after starting server)
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" http://localhost:4000/api/admin/twitter-status
```

## Dashboard Features
- **Live Tweets**: Shows real-time analyzed tweets
- **Rate Limit Status**: Shows when API will be available again
- **Token Rotation**: Automatically uses multiple tokens if configured
- **Fallback Mode**: Uses sample data when API is unavailable

## Next Steps
1. Wait for current rate limit to reset (usually 15 minutes)
2. Or add more Bearer tokens to `TWITTER_BEARER_TOKENS`
3. Restart the server: `node server.js`
4. Check the dashboard for real-time data
