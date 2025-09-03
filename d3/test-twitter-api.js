#!/usr/bin/env node
/**
 * Twitter API Test Script
 * Tests connectivity, authentication, and data fetching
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

async function testTwitterAPI() {
  console.log('🐦 Testing Twitter API Integration...\n');

  // Test 1: Check tokens
  console.log('1. Checking Twitter tokens...');
  const tokens = getBearerTokens();
  if (!tokens.length) {
    console.log('❌ No Twitter tokens found in config.env');
    console.log('   Please set TWITTER_BEARER_TOKEN or TWITTER_BEARER_TOKENS');
    return;
  }
  console.log(`✅ Found ${tokens.length} token(s)`);
  tokens.forEach((token, i) => {
    const masked = token.substring(0, 20) + '...' + token.substring(token.length - 10);
    console.log(`   Token ${i+1}: ${masked}`);
  });

  // Test 2: Test basic connectivity
  console.log('\n2. Testing basic connectivity...');
  try {
    const response = await fetch('https://api.twitter.com/2/tweets/search/recent?query=test&max_results=10', {
      headers: { Authorization: `Bearer ${tokens[0]}` },
      timeout: 10000
    });
    
    console.log(`✅ Twitter API reachable (Status: ${response.status})`);
    
    if (response.status === 401) {
      console.log('❌ Authentication failed - token may be invalid or expired');
      return;
    }
    
    if (response.status === 429) {
      console.log('⚠️  Rate limited - token is valid but quota exceeded');
      const retryAfter = response.headers.get('retry-after');
      if (retryAfter) {
        console.log(`   Retry after: ${retryAfter} seconds`);
      }
      return;
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log(`❌ API error: ${response.status} - ${errorText}`);
      return;
    }
    
    const data = await response.json();
    console.log(`✅ Successfully fetched ${data.data?.length || 0} tweets`);
    
    if (data.data && data.data.length > 0) {
      console.log('   Sample tweet:', data.data[0].text.substring(0, 100) + '...');
    }
    
  } catch (error) {
    if (error.code === 'ENOTFOUND' || error.message.includes('getaddrinfo ENOTFOUND')) {
      console.log('❌ Network/DNS issue - cannot reach api.twitter.com');
      console.log('   Check your internet connection and DNS settings');
    } else if (error.name === 'AbortError') {
      console.log('❌ Request timeout - Twitter API is slow or unreachable');
    } else {
      console.log('❌ Connection error:', error.message);
    }
    return;
  }

  // Test 3: Test with your configured queries
  console.log('\n3. Testing with configured queries...');
  const queries = process.env.TWITTER_QUERIES ? 
    process.env.TWITTER_QUERIES.split(/[;\n]/).map(q => q.trim()).filter(Boolean) :
    [process.env.TWITTER_SEARCH_QUERY || '#news -is:retweet -is:reply lang:en'];
  
  console.log(`Found ${queries.length} query(ies):`);
  queries.forEach((q, i) => {
    console.log(`   Query ${i+1}: ${q.substring(0, 80)}${q.length > 80 ? '...' : ''}`);
  });

  for (let i = 0; i < Math.min(queries.length, 2); i++) {
    const query = queries[i];
    console.log(`\n   Testing query ${i+1}...`);
    
    try {
      const params = new URLSearchParams();
      params.set('query', query);
      params.set('max_results', '10');
      params.set('tweet.fields', 'created_at,lang,author_id');
      
      const response = await fetch(`https://api.twitter.com/2/tweets/search/recent?${params}`, {
        headers: { Authorization: `Bearer ${tokens[0]}` },
        timeout: 15000
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(`   ✅ Query ${i+1} successful: ${data.data?.length || 0} tweets`);
      } else {
        console.log(`   ❌ Query ${i+1} failed: ${response.status}`);
      }
    } catch (error) {
      console.log(`   ❌ Query ${i+1} error: ${error.message}`);
    }
  }

  // Test 4: Test token rotation
  if (tokens.length > 1) {
    console.log('\n4. Testing token rotation...');
    for (let i = 0; i < Math.min(tokens.length, 3); i++) {
      try {
        const response = await fetch('https://api.twitter.com/2/tweets/search/recent?query=test&max_results=5', {
          headers: { Authorization: `Bearer ${tokens[i]}` },
          timeout: 10000
        });
        console.log(`   Token ${i+1}: Status ${response.status} ${response.ok ? '✅' : '❌'}`);
      } catch (error) {
        console.log(`   Token ${i+1}: Error ${error.message}`);
      }
    }
  }

  console.log('\n🎯 Recommendations:');
  if (tokens.length === 0) {
    console.log('- Add valid Twitter Bearer tokens to config.env');
  } else {
    console.log('- If getting 401 errors: Check if tokens are valid and not expired');
    console.log('- If getting 429 errors: Wait for rate limit reset or add more tokens');
    console.log('- If getting network errors: Check internet connection and firewall');
    console.log('- For production: Use multiple tokens for better rate limit handling');
  }
}

// Run the test
testTwitterAPI().catch(console.error);
