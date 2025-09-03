#!/usr/bin/env node
/**
 * Test script to verify the WeMind system functionality
 */

const { analyzeTextsWithPython, fallbackAnalysis } = require('./modelService');
const { getAnalyzedTweets, getHighThreatTweets, refreshNow } = require('./twitterService');

async function testSystem() {
  console.log('🧪 Testing WeMind System...\n');

  // Test 1: Fallback Analysis
  console.log('1. Testing fallback analysis...');
  try {
    const testTexts = [
      "This is a great day for innovation!",
      "I hate this terrible situation",
      "This is a threat to our security"
    ];
    
    const result = fallbackAnalysis(testTexts);
    console.log('✅ Fallback analysis working:', result.results.length, 'results');
    
    result.results.forEach((r, i) => {
      console.log(`   Text ${i+1}: ${r.sentiment.label} sentiment, ${r.threat.level} threat`);
    });
  } catch (error) {
    console.log('❌ Fallback analysis failed:', error.message);
  }

  // Test 2: Python Model (with timeout)
  console.log('\n2. Testing Python model...');
  try {
    const testTexts = ["Test tweet for analysis"];
    const result = await analyzeTextsWithPython(testTexts);
    console.log('✅ Python model working:', result.results.length, 'results');
  } catch (error) {
    console.log('⚠️  Python model failed (expected):', error.message);
  }

  // Test 3: Twitter Service
  console.log('\n3. Testing Twitter service...');
  try {
    const analyzedTweets = getAnalyzedTweets();
    const highThreatTweets = getHighThreatTweets();
    
    console.log(`✅ Twitter service working:`);
    console.log(`   - Analyzed tweets: ${analyzedTweets.length}`);
    console.log(`   - High threat tweets: ${highThreatTweets.length}`);
    
    if (analyzedTweets.length > 0) {
      console.log('   - Sample tweet:', analyzedTweets[0].tweet?.text?.substring(0, 50) + '...');
    }
  } catch (error) {
    console.log('❌ Twitter service failed:', error.message);
  }

  // Test 4: Force Refresh
  console.log('\n4. Testing force refresh...');
  try {
    const result = await refreshNow();
    console.log('✅ Force refresh working:', result.length, 'tweets');
  } catch (error) {
    console.log('❌ Force refresh failed:', error.message);
  }

  console.log('\n🎉 System test completed!');
  console.log('\nTo test the dashboard:');
  console.log('1. Start the server: node server.js');
  console.log('2. Open http://localhost:4000');
  console.log('3. Login as admin');
  console.log('4. Go to "Live Tweets" section');
  console.log('5. Click "Refresh Now" button');
}

// Run the test
testSystem().catch(console.error);
