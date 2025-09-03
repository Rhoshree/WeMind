#!/usr/bin/env node
/**
 * Test script to verify real-time Twitter data improvements
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const { getRateLimitStatus, refreshNow, getAnalyzedTweets } = require('./twitterService');

async function testRealtimeData() {
  console.log('🚀 Testing Real-Time Twitter Data Improvements...\n');

  // Check current status
  const status = getRateLimitStatus();
  console.log('📊 Current Status:');
  console.log(`   - Tokens configured: ${status.tokensConfigured}`);
  console.log(`   - Rate limited: ${status.isRateLimited ? 'Yes' : 'No'}`);
  if (status.isRateLimited) {
    console.log(`   - Resets at: ${status.rateLimitedUntil}`);
    console.log(`   - Time remaining: ${status.timeUntilResetMinutes} minutes`);
  }

  // Test force refresh
  console.log('\n🔄 Testing force refresh (bypasses rate limit)...');
  try {
    const result = await refreshNow();
    console.log(`✅ Force refresh successful: ${result.length} tweets`);
    
    if (result.length > 0) {
      console.log('\n📱 Sample tweets:');
      result.slice(0, 3).forEach((item, i) => {
        const tweet = item.tweet;
        const analysis = item.analysis;
        console.log(`${i+1}. ${tweet.text.substring(0, 80)}...`);
        console.log(`   Sentiment: ${analysis.sentiment.label}, Threat: ${analysis.threat.level}`);
        console.log(`   Source: ${tweet.id.startsWith('sample_') ? 'Sample Data' : 'Real Twitter API'}`);
      });
    }
  } catch (error) {
    console.log('❌ Force refresh failed:', error.message);
  }

  // Check analyzed tweets
  const analyzedTweets = getAnalyzedTweets();
  console.log(`\n📈 Total analyzed tweets in cache: ${analyzedTweets.length}`);
  
  if (analyzedTweets.length > 0) {
    const realTweets = analyzedTweets.filter(item => !item.tweet.id.startsWith('sample_'));
    const sampleTweets = analyzedTweets.filter(item => item.tweet.id.startsWith('sample_'));
    
    console.log(`   - Real Twitter data: ${realTweets.length}`);
    console.log(`   - Sample data: ${sampleTweets.length}`);
    
    if (realTweets.length > 0) {
      console.log('\n🎉 SUCCESS: Real Twitter data is being collected!');
      console.log('   The system is now prioritizing real data over sample data.');
    } else {
      console.log('\n⚠️  Currently using sample data due to rate limits.');
      console.log('   Add more Twitter tokens to get real-time data.');
    }
  }

  console.log('\n💡 Next steps:');
  if (status.tokensConfigured < 3) {
    console.log('1. Run: node get-more-tokens.js (for token setup guide)');
    console.log('2. Add more Bearer tokens to config.env');
    console.log('3. Restart server: node server.js');
  } else {
    console.log('1. Start server: node server.js');
    console.log('2. Open dashboard: http://localhost:4000');
    console.log('3. Check "Live Tweets" section for real-time data');
  }
  
  console.log('\n⚡ System improvements active:');
  console.log('- Faster polling (2 minutes instead of 5)');
  console.log('- Shorter backoff (5 minutes instead of 15)');
  console.log('- Aggressive retry on rate limit reset');
  console.log('- Prioritizes real data over sample data');
}

testRealtimeData().catch(console.error);
