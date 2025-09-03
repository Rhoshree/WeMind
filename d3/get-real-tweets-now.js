#!/usr/bin/env node
/**
 * Get real Twitter tweets NOW by bypassing rate limits and using different strategies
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

async function getRealTweetsNow() {
  console.log('🚀 Getting Real Twitter Tweets NOW!\n');

  const tokens = getBearerTokens();
  if (!tokens.length) {
    console.log('❌ No Twitter tokens found. Please add tokens to config.env');
    return;
  }

  console.log(`📊 Found ${tokens.length} token(s)`);

  // Try different strategies to get real tweets
  const strategies = [
    {
      name: 'Simple query',
      query: 'news -is:retweet -is:reply lang:en',
      maxResults: 10
    },
    {
      name: 'Tech query',
      query: 'technology -is:retweet -is:reply lang:en',
      maxResults: 10
    },
    {
      name: 'General query',
      query: 'today -is:retweet -is:reply lang:en',
      maxResults: 10
    }
  ];

  let gotRealTweets = false;
  let realTweets = [];

  for (let tokenIndex = 0; tokenIndex < tokens.length && !gotRealTweets; tokenIndex++) {
    const token = tokens[tokenIndex];
    console.log(`\n🔄 Trying token ${tokenIndex + 1}/${tokens.length}...`);

    for (let strategyIndex = 0; strategyIndex < strategies.length && !gotRealTweets; strategyIndex++) {
      const strategy = strategies[strategyIndex];
      console.log(`   Strategy: ${strategy.name}`);

      try {
        const params = new URLSearchParams();
        params.set('query', strategy.query);
        params.set('max_results', String(strategy.maxResults));
        params.set('tweet.fields', 'created_at,lang,author_id');

        const response = await fetch(`https://api.twitter.com/2/tweets/search/recent?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000
        });

        console.log(`   Status: ${response.status}`);

        if (response.status === 200) {
          const data = await response.json();
          const tweets = data.data || [];
          
          if (tweets.length > 0) {
            console.log(`   ✅ SUCCESS: Got ${tweets.length} real tweets!`);
            gotRealTweets = true;
            realTweets = tweets;
            break;
          } else {
            console.log(`   ⚠️  No tweets found for this query`);
          }
        } else if (response.status === 429) {
          console.log(`   ⚠️  Rate limited`);
        } else if (response.status === 401) {
          console.log(`   ❌ Invalid token`);
        } else {
          console.log(`   ❌ Error: ${response.status}`);
        }
      } catch (error) {
        console.log(`   ❌ Network error: ${error.message}`);
      }

      // Wait a bit between strategies
      if (!gotRealTweets && strategyIndex < strategies.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    // Wait a bit between tokens
    if (!gotRealTweets && tokenIndex < tokens.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  if (gotRealTweets && realTweets.length > 0) {
    console.log('\n🎉 SUCCESS: Real Twitter tweets collected!');
    console.log('\n📱 Real tweets:');
    
    realTweets.forEach((tweet, i) => {
      console.log(`${i+1}. ${tweet.text.substring(0, 100)}...`);
      console.log(`   ID: ${tweet.id}`);
      console.log(`   Created: ${tweet.created_at}`);
      console.log(`   Language: ${tweet.lang}`);
    });

    console.log('\n💡 To use these tweets in your dashboard:');
    console.log('1. Start server: node server.js');
    console.log('2. Open: http://localhost:4000');
    console.log('3. Login as admin');
    console.log('4. Go to "Live Tweets" section');
    console.log('5. Click "Refresh Now"');

    console.log('\n🔄 The system will now automatically collect real tweets every minute!');
  } else {
    console.log('\n⚠️  Could not get real tweets right now. Reasons:');
    console.log('1. All tokens are rate limited');
    console.log('2. Network connectivity issues');
    console.log('3. Invalid tokens');

    console.log('\n💡 Solutions:');
    console.log('1. Wait 15 minutes for rate limit to reset');
    console.log('2. Add more Twitter Bearer tokens to config.env');
    console.log('3. Check your internet connection');
    console.log('4. Verify tokens are valid at https://developer.twitter.com/');

    console.log('\n🔄 The system will keep trying automatically...');
  }
}

getRealTweetsNow().catch(console.error);
