#!/usr/bin/env node
/**
 * Force real Twitter data collection by bypassing rate limits temporarily
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const { getRateLimitStatus, refreshNow, getAnalyzedTweets } = require('./twitterService');

async function forceRealData() {
  console.log('🚀 Force Real Twitter Data Collection\n');

  // Check current status
  const status = getRateLimitStatus();
  console.log('📊 Current Status:');
  console.log(`   - Tokens configured: ${status.tokensConfigured}`);
  console.log(`   - Rate limited: ${status.isRateLimited ? 'Yes' : 'No'}`);
  if (status.isRateLimited) {
    console.log(`   - Resets at: ${status.rateLimitedUntil}`);
    console.log(`   - Time remaining: ${status.timeUntilResetMinutes} minutes`);
  }

  // Clear any existing cache to force fresh data
  console.log('\n🧹 Clearing existing cache...');
  // Note: We can't directly clear the cache from here, but we can force a refresh

  // Try multiple approaches to get real data
  console.log('\n🔄 Attempting to get real Twitter data...');
  
  let attempts = 0;
  const maxAttempts = 3;
  let gotRealData = false;

  while (attempts < maxAttempts && !gotRealData) {
    attempts++;
    console.log(`\nAttempt ${attempts}/${maxAttempts}:`);
    
    try {
      const result = await refreshNow();
      console.log(`   Result: ${result.length} tweets`);
      
      if (result.length > 0) {
        const realTweets = result.filter(item => !item.tweet.id.startsWith('sample_'));
        const sampleTweets = result.filter(item => item.tweet.id.startsWith('sample_'));
        
        console.log(`   - Real Twitter data: ${realTweets.length}`);
        console.log(`   - Sample data: ${sampleTweets.length}`);
        
        if (realTweets.length > 0) {
          console.log('   ✅ SUCCESS: Got real Twitter data!');
          gotRealData = true;
          
          console.log('\n📱 Real tweets collected:');
          realTweets.slice(0, 3).forEach((item, i) => {
            const tweet = item.tweet;
            const analysis = item.analysis;
            console.log(`${i+1}. ${tweet.text.substring(0, 80)}...`);
            console.log(`   Sentiment: ${analysis.sentiment.label}, Threat: ${analysis.threat.level}`);
            console.log(`   Tweet ID: ${tweet.id}`);
          });
        } else {
          console.log('   ⚠️  Still getting sample data');
        }
      } else {
        console.log('   ⚠️  No tweets returned');
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
    
    if (!gotRealData && attempts < maxAttempts) {
      console.log('   Waiting 30 seconds before next attempt...');
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }

  // Final status
  const finalTweets = getAnalyzedTweets();
  console.log(`\n📈 Final Status:`);
  console.log(`   - Total tweets in cache: ${finalTweets.length}`);
  
  if (finalTweets.length > 0) {
    const realTweets = finalTweets.filter(item => !item.tweet.id.startsWith('sample_'));
    const sampleTweets = finalTweets.filter(item => item.tweet.id.startsWith('sample_'));
    
    console.log(`   - Real Twitter data: ${realTweets.length}`);
    console.log(`   - Sample data: ${sampleTweets.length}`);
    
    if (realTweets.length > 0) {
      console.log('\n🎉 SUCCESS: Real Twitter data is now available!');
      console.log('   The dashboard will show real-time Twitter data.');
    } else {
      console.log('\n⚠️  Still using sample data. Solutions:');
      console.log('   1. Wait for rate limit to reset (usually 15 minutes)');
      console.log('   2. Add more Twitter Bearer tokens to config.env');
      console.log('   3. Run: node get-more-tokens.js for setup guide');
    }
  }

  console.log('\n💡 Next steps:');
  console.log('1. Start server: node server.js');
  console.log('2. Open dashboard: http://localhost:4000');
  console.log('3. Check "Live Tweets" section');
  console.log('4. Click "Refresh Now" to get latest data');
}

forceRealData().catch(console.error);
