#!/usr/bin/env node
/**
 * Script to help you get more Twitter API tokens for better rate limit handling
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

function getCurrentTokens() {
  const multi = (process.env.TWITTER_BEARER_TOKENS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (multi.length) return multi;
  const single = (process.env.TWITTER_BEARER_TOKEN || '').trim();
  return single ? [single] : [];
}

function main() {
  console.log('🐦 Twitter API Token Setup Helper\n');
  
  const currentTokens = getCurrentTokens();
  console.log(`Current tokens: ${currentTokens.length}`);
  
  if (currentTokens.length === 0) {
    console.log('❌ No tokens found. Please add at least one token to config.env');
    return;
  }
  
  console.log('\n📋 To get more tokens for better rate limit handling:');
  console.log('\n1. Go to Twitter Developer Portal: https://developer.twitter.com/');
  console.log('2. Sign in with your Twitter account');
  console.log('3. Create a new App (or use existing one):');
  console.log('   - Click "Create App" or "New Project"');
  console.log('   - Fill in app details (name, description, etc.)');
  console.log('   - Accept terms and create');
  console.log('4. Generate Bearer Token:');
  console.log('   - Go to "Keys and Tokens" tab');
  console.log('   - Click "Generate" under "Bearer Token"');
  console.log('   - Copy the token');
  console.log('5. Add to config.env:');
  console.log('   - Open d3/config.env');
  console.log('   - Update TWITTER_BEARER_TOKENS with comma-separated tokens');
  console.log('   - Example: TWITTER_BEARER_TOKENS=token1,token2,token3');
  
  console.log('\n💡 Benefits of multiple tokens:');
  console.log('- Each token has its own rate limit (300 requests per 15 minutes)');
  console.log('- System automatically rotates between tokens');
  console.log('- More tokens = more requests = more real-time data');
  console.log('- Recommended: 3-5 tokens for good coverage');
  
  console.log('\n⚡ Current system improvements:');
  console.log('- Reduced polling interval to 2 minutes');
  console.log('- Shorter backoff time (5 minutes instead of 15)');
  console.log('- More aggressive retry mechanism');
  console.log('- Prioritizes real Twitter data over sample data');
  
  console.log('\n🔄 After adding more tokens:');
  console.log('1. Restart the server: node server.js');
  console.log('2. Check dashboard for real-time data');
  console.log('3. Monitor rate limit status in admin panel');
  
  console.log('\n📊 Rate limit math:');
  console.log(`- Current: ${currentTokens.length} token(s) = ${currentTokens.length * 300} requests per 15 minutes`);
  console.log('- With 3 tokens: 900 requests per 15 minutes');
  console.log('- With 5 tokens: 1500 requests per 15 minutes');
  console.log('- Each request can fetch up to 100 tweets');
}

main();
