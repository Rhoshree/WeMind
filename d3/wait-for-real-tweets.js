#!/usr/bin/env node
/**
 * Wait for Twitter rate limit to reset and get real tweets
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

function getBearerTokens() {
  const multi = (process.env.TWITTER_BEARER_TOKENS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (multi.length) return multi;
  const single = (process.env.TWITTER_BEARER_TOKEN || '').trim();
  return single ? [single] : [];
}

async function waitForRealTweets() {
  console.log('⏳ Waiting for Twitter Rate Limit to Reset...\n');

  const tokens = getBearerTokens();
  if (!tokens.length) {
    console.log('❌ No Twitter tokens found. Please add tokens to config.env');
    return;
  }

  console.log(`📊 Monitoring ${tokens.length} token(s) for rate limit reset\n`);

  let attempts = 0;
  const maxAttempts = 30; // Try for 30 minutes
  let gotRealTweets = false;

  while (attempts < maxAttempts && !gotRealTweets) {
    attempts++;
    console.log(`🔄 Attempt ${attempts}/${maxAttempts} (${new Date().toLocaleTimeString()})`);

    for (let i = 0; i < tokens.length && !gotRealTweets; i++) {
      const token = tokens[i];
      console.log(`   Testing token ${i + 1}/${tokens.length}...`);

      try {
        const response = await fetch('https://api.twitter.com/2/tweets/search/recent?query=news&max_results=5', {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000
        });

        console.log(`   Status: ${response.status}`);

        if (response.status === 200) {
          const data = await response.json();
          const tweets = data.data || [];
          
          if (tweets.length > 0) {
            console.log(`   ✅ SUCCESS: Rate limit reset! Got ${tweets.length} real tweets!`);
            gotRealTweets = true;
            
            console.log('\n🎉 REAL TWITTER TWEETS COLLECTED:');
            tweets.forEach((tweet, idx) => {
              console.log(`${idx+1}. ${tweet.text.substring(0, 100)}...`);
              console.log(`   ID: ${tweet.id}`);
              console.log(`   Created: ${tweet.created_at}`);
            });

            console.log('\n🚀 Starting server with real-time data...');
            console.log('Run: node server.js');
            console.log('Then open: http://localhost:4000');
            console.log('Login as admin and check "Live Tweets" section');
            
            break;
          }
        } else if (response.status === 429) {
          console.log(`   ⚠️  Still rate limited`);
        } else if (response.status === 401) {
          console.log(`   ❌ Invalid token`);
        } else {
          console.log(`   ❌ Error: ${response.status}`);
        }
      } catch (error) {
        console.log(`   ❌ Network error: ${error.message}`);
      }
    }

    if (!gotRealTweets) {
      console.log(`   ⏳ Waiting 60 seconds before next attempt...\n`);
      await new Promise(resolve => setTimeout(resolve, 60000));
    }
  }

  if (!gotRealTweets) {
    console.log('\n⚠️  Rate limit still active after 30 minutes.');
    console.log('\n💡 Solutions:');
    console.log('1. Add more Twitter Bearer tokens to config.env');
    console.log('2. Wait longer (rate limits can take up to 15 minutes)');
    console.log('3. Check if your token has higher rate limits');
    
    console.log('\n📋 To add more tokens:');
    console.log('1. Go to: https://developer.twitter.com/');
    console.log('2. Create new apps');
    console.log('3. Generate Bearer tokens');
    console.log('4. Add to config.env: TWITTER_BEARER_TOKENS=token1,token2,token3');
    console.log('5. Restart server: node server.js');
  }
}

waitForRealTweets().catch(console.error);
