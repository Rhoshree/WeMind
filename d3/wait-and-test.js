#!/usr/bin/env node
/**
 * Wait for Twitter API rate limit to reset and then test
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const { getRateLimitStatus, refreshNow } = require('./twitterService');

async function waitAndTest() {
  console.log('⏳ Checking Twitter API rate limit status...\n');
  
  const status = getRateLimitStatus();
  
  if (!status.isRateLimited) {
    console.log('✅ No rate limit active - Twitter API should be available!');
    console.log('\n🧪 Testing Twitter API...');
    
    try {
      const result = await refreshNow();
      console.log(`✅ Successfully fetched ${result.length} tweets`);
      
      if (result.length > 0) {
        console.log('\n📊 Sample tweets:');
        result.slice(0, 3).forEach((item, i) => {
          console.log(`${i+1}. ${item.tweet.text.substring(0, 80)}...`);
          console.log(`   Sentiment: ${item.analysis.sentiment.label}, Threat: ${item.analysis.threat.level}`);
        });
      }
      
      console.log('\n🎉 Twitter API is working! Check your dashboard at http://localhost:4000');
      
    } catch (error) {
      console.log('❌ Error testing Twitter API:', error.message);
    }
    
  } else {
    console.log('⏰ Rate limit is active:');
    console.log(`   - Resets at: ${status.rateLimitedUntil}`);
    console.log(`   - Time remaining: ${status.timeUntilResetMinutes} minutes`);
    
    if (status.lastRateLimitInfo) {
      console.log(`   - Last rate limit: Token ${status.lastRateLimitInfo.tokenIndex + 1} at ${status.lastRateLimitInfo.timestamp}`);
    }
    
    console.log('\n💡 Options:');
    console.log('1. Wait for rate limit to reset (usually 15 minutes)');
    console.log('2. Add more Twitter Bearer tokens to config.env');
    console.log('3. Check setup-twitter-tokens.md for detailed instructions');
    
    console.log('\n🔄 To check again later, run: node wait-and-test.js');
  }
}

waitAndTest().catch(console.error);
