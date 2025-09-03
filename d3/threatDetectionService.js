/**
 * Threat Detection Service
 * Integrates VIP NLP with Twitter API for real-time threat detection
 */

const vipNlpService = require('./vipNlpService');
const twitterService = require('./twitterService');

// In-memory storage for detected threats
let detectedThreats = [];
let threatDetectionInterval = null;

/**
 * Start real-time threat detection
 */
async function startThreatDetection() {
  console.log('🚨 Starting real-time threat detection...');
  
  // Clear any existing interval
  if (threatDetectionInterval) {
    clearInterval(threatDetectionInterval);
  }
  
  // Run initial threat detection
  await detectThreatsFromTwitter();
  
  // Set up periodic threat detection (every 5 minutes)
  threatDetectionInterval = setInterval(async () => {
    await detectThreatsFromTwitter();
  }, 5 * 60 * 1000);
  
  console.log('✅ Real-time threat detection started');
}

/**
 * Stop real-time threat detection
 */
function stopThreatDetection() {
  if (threatDetectionInterval) {
    clearInterval(threatDetectionInterval);
    threatDetectionInterval = null;
    console.log('🛑 Real-time threat detection stopped');
  }
}

/**
 * Detect threats from Twitter using VIP NLP
 */
async function detectThreatsFromTwitter() {
  try {
    console.log('🔍 Scanning Twitter for threats...');
    
    // Get recent tweets (this would normally come from Twitter API)
    const recentTweets = await getRecentTweetsForAnalysis();
    
    if (!recentTweets || recentTweets.length === 0) {
      console.log('No recent tweets to analyze');
      return;
    }
    
    console.log(`Analyzing ${recentTweets.length} tweets for threats...`);
    
    // Analyze each tweet with VIP NLP
    for (const tweet of recentTweets) {
      try {
        const analysis = await vipNlpService.analyzeTextWithVipNlp(tweet.text);
        
        // Check if this tweet contains threats
        if (analysis.threat && analysis.threat.level !== 'GREEN') {
          const threat = {
            id: tweet.id || `threat-${Date.now()}-${Math.random()}`,
            tweet: tweet,
            analysis: analysis,
            threat_level: analysis.threat.level,
            timestamp: new Date().toISOString(),
            source: 'Twitter API',
            processed: true
          };
          
          // Add to detected threats if not already present
          const existingThreat = detectedThreats.find(t => t.id === threat.id);
          if (!existingThreat) {
            detectedThreats.push(threat);
            console.log(`🚨 New threat detected: ${analysis.threat.level} - ${analysis.threat.reason}`);
          }
        }
      } catch (error) {
        console.error('Error analyzing tweet:', error.message);
      }
    }
    
    // Keep only recent threats (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    detectedThreats = detectedThreats.filter(threat => 
      new Date(threat.timestamp) > oneDayAgo
    );
    
    console.log(`✅ Threat detection completed. Total threats: ${detectedThreats.length}`);
    
  } catch (error) {
    console.error('Error in threat detection:', error.message);
  }
}

/**
 * Get recent tweets for analysis (simulated for now)
 */
async function getRecentTweetsForAnalysis() {
  try {
    // This would normally fetch from Twitter API
    // For now, we'll use simulated data
    const simulatedTweets = [
      {
        id: 'sim-1',
        text: 'I hate this politician so much, they should be removed from office!',
        created_at: new Date().toISOString(),
        user: { screen_name: 'user1', name: 'User One' }
      },
      {
        id: 'sim-2',
        text: 'This is a great day for our community!',
        created_at: new Date().toISOString(),
        user: { screen_name: 'user2', name: 'User Two' }
      },
      {
        id: 'sim-3',
        text: 'We should boycott this company immediately!',
        created_at: new Date().toISOString(),
        user: { screen_name: 'user3', name: 'User Three' }
      },
      {
        id: 'sim-4',
        text: 'I want to kill this person for what they did!',
        created_at: new Date().toISOString(),
        user: { screen_name: 'user4', name: 'User Four' }
      },
      {
        id: 'sim-5',
        text: 'Amazing news today! So happy!',
        created_at: new Date().toISOString(),
        user: { screen_name: 'user5', name: 'User Five' }
      }
    ];
    
    return simulatedTweets;
  } catch (error) {
    console.error('Error getting recent tweets:', error.message);
    return [];
  }
}

/**
 * Get all detected threats
 */
function getDetectedThreats() {
  return detectedThreats.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Get high-level threats (RED level)
 */
function getHighLevelThreats() {
  return detectedThreats.filter(threat => threat.threat_level === 'RED');
}

/**
 * Get medium-level threats (YELLOW level)
 */
function getMediumLevelThreats() {
  return detectedThreats.filter(threat => threat.threat_level === 'YELLOW');
}

/**
 * Manually analyze a text for threats
 */
async function analyzeTextForThreats(text) {
  try {
    const analysis = await vipNlpService.analyzeTextWithVipNlp(text);
    
    const threat = {
      id: `manual-${Date.now()}`,
      tweet: {
        id: 'manual',
        text: text,
        created_at: new Date().toISOString(),
        user: { screen_name: 'manual', name: 'Manual Analysis' }
      },
      analysis: analysis,
      threat_level: analysis.threat.level,
      timestamp: new Date().toISOString(),
      source: 'Manual Analysis',
      processed: true
    };
    
    // Add to detected threats
    detectedThreats.unshift(threat);
    
    return threat;
  } catch (error) {
    console.error('Error in manual threat analysis:', error.message);
    throw error;
  }
}

/**
 * Get threat detection status
 */
function getThreatDetectionStatus() {
  return {
    active: threatDetectionInterval !== null,
    total_threats: detectedThreats.length,
    high_level_threats: getHighLevelThreats().length,
    medium_level_threats: getMediumLevelThreats().length,
    last_detection: detectedThreats.length > 0 ? detectedThreats[0].timestamp : null,
    detection_interval: '5 minutes'
  };
}

/**
 * Clear all detected threats
 */
function clearAllThreats() {
  detectedThreats = [];
  console.log('🗑️ All detected threats cleared');
}

module.exports = {
  startThreatDetection,
  stopThreatDetection,
  detectThreatsFromTwitter,
  getDetectedThreats,
  getHighLevelThreats,
  getMediumLevelThreats,
  analyzeTextForThreats,
  getThreatDetectionStatus,
  clearAllThreats
};
