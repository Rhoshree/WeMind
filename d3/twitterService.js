const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { analyzeTextsWithFullModel, fallbackAnalysis } = require('./modelService');

let cachedTweets = [];
let highThreatTweets = []; // Separate cache for high-threat tweets
let lastSinceId = null;
let isPolling = false;
let rateLimitedUntil = 0; // epoch ms when we can resume
let lastRateLimitInfo = null; // Store rate limit info for debugging
let tokenIndex = 0; // round-robin index for bearer tokens
let queryIndex = 0; // round-robin index for queries

function getBearerTokens() {
  const multi = (process.env.TWITTER_BEARER_TOKENS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (multi.length) return multi;
  const single = (process.env.TWITTER_BEARER_TOKEN || '').trim();
  return single ? [single] : [];
}

function getQueries() {
  const multi = (process.env.TWITTER_QUERIES || '')
    .split(/\r?\n|;/)
    .map(s => s.trim())
    .filter(Boolean);

  const validRe = /(#[A-Za-z0-9_]+|mentions:\w+|\w+)/;
  let queries = multi.length ? multi.filter(q => validRe.test(q) && q.length > 3) : [];

  if (!queries.length) {
    const legacy = (process.env.TWITTER_SEARCH_QUERY || '').trim();
    queries = legacy && validRe.test(legacy) ? [legacy] : [];
  }

  if (!queries.length) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('No valid TWITTER_QUERIES/TWITTER_SEARCH_QUERY found; falling back to default.');
    }
    queries = ['#news -is:retweet -is:reply lang:en'];
  }
  return queries;
}

function getNextToken() {
  const tokens = getBearerTokens();
  if (!tokens.length) return null;
  const idx = tokenIndex % tokens.length;
  const t = tokens[idx];
  tokenIndex = (tokenIndex + 1) % tokens.length;
  return { token: t, index: idx, total: tokens.length };
}

function getNextQuery() {
  const queries = getQueries();
  const q = queries[queryIndex % queries.length];
  queryIndex = (queryIndex + 1) % queries.length;
  return q;
}

async function searchRecent(query, sinceId, pageToken, bearerToken) {
  const maxResults = Math.max(10, Math.min(100, parseInt(process.env.TWITTER_MAX_RESULTS_PER_PAGE || '50', 10)));
  const params = new URLSearchParams();
  params.set('max_results', String(maxResults));
  params.set('tweet.fields', 'created_at,lang,author_id');
  params.set('query', query);
  if (sinceId) params.set('since_id', sinceId);
  if (pageToken) params.set('next_token', pageToken);
  const url = `https://api.twitter.com/2/tweets/search/recent?${params.toString()}`;

  try {
    return await fetch(url, { 
      headers: { Authorization: `Bearer ${bearerToken}` },
      timeout: 10000 // 10 second timeout
    });
  } catch (error) {
    // Handle network errors gracefully
    if (error.code === 'ENOTFOUND' || error.message.includes('getaddrinfo ENOTFOUND')) {
      console.warn('Twitter API unreachable - network/DNS issue');
      return { status: 503, ok: false }; // Service unavailable
    }
    throw error;
  }
}

function generateSampleTweets() {
  // Only use sample data for network errors, not rate limits
  const sampleTweets = [
    {
      id: `sample_${Date.now()}_1`,
      text: "Great day for innovation in technology! #TechNews #Innovation",
      created_at: new Date().toISOString(),
      lang: "en"
    },
    {
      id: `sample_${Date.now()}_2`, 
      text: "Looking forward to the new developments in AI and machine learning",
      created_at: new Date(Date.now() - 300000).toISOString(),
      lang: "en"
    },
    {
      id: `sample_${Date.now()}_3`,
      text: "Climate change awareness is crucial for our future generations",
      created_at: new Date(Date.now() - 600000).toISOString(),
      lang: "en"
    }
  ];
  return sampleTweets;
}

async function fetchRecentTweetsPaginated() {
  const tokens = getBearerTokens();
  if (!tokens.length) {
    console.log('No Twitter tokens configured - cannot fetch real data');
    return [];
  }

  const query = getNextQuery();
  if (process.env.NODE_ENV !== 'production') {
    console.log('Twitter query:', query.slice(0, 140));
  }

  const maxPages = Math.max(1, parseInt(process.env.TWITTER_MAX_PAGES || '2', 10));
  let page = 0;
  let nextToken = null;
  let collected = [];
  let networkError = false;

  while (page < maxPages) {
    let attempts = 0;
    let pageData = null;
    let maxRetryAfterMs = 0;
    let saw429 = false;
    while (attempts < tokens.length) {
      const { token: bearer, index, total } = getNextToken() || {};
      if (!bearer) return collected;
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Using bearer token [${index + 1}/${total}] for page ${page + 1}`);
      }
      const resp = await searchRecent(query, lastSinceId, nextToken, bearer);
      if (resp.status === 429 || resp.status === 401 || resp.status === 403) {
        // capture retry-after for 429s
        if (resp.status === 429) {
          saw429 = true;
          const retryAfterHeader = resp.headers.get('retry-after');
          const retryAfterSec = retryAfterHeader ? parseInt(retryAfterHeader, 10) : NaN;
          const retryAfterMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0 ? retryAfterSec * 1000 : 0;
          if (retryAfterMs > maxRetryAfterMs) maxRetryAfterMs = retryAfterMs;
          
          // Store rate limit info for debugging
          lastRateLimitInfo = {
            tokenIndex: index,
            retryAfter: retryAfterSec,
            timestamp: new Date().toISOString()
          };
          
          if (process.env.NODE_ENV !== 'production') {
            console.log(`Token ${index + 1} rate limited. Retry after: ${retryAfterSec}s`);
          }
        }
        // try next token
        attempts += 1;
        continue;
      }
      if (resp.status === 503) {
        // Network/DNS issue
        networkError = true;
        attempts = tokens.length;
        break;
      }
      if (!resp.ok) {
        const text = await resp.text();
        console.warn('Twitter API error:', resp.status, text);
        // unrecoverable for this page
        attempts = tokens.length;
        break;
      }
      pageData = await resp.json();
      break;
    }

    if (!pageData) {
      // no success with available tokens
      if (saw429) {
        // Use much shorter backoff times to try again sooner
        const defaultBackoffMs = Math.max(60_000, parseInt(process.env.TWITTER_RATE_LIMIT_BACKOFF_MS || '120000', 10)); // 2 minutes instead of 5
        const backoffMs = Math.max(maxRetryAfterMs, defaultBackoffMs);
        rateLimitedUntil = Date.now() + backoffMs;
        if (process.env.NODE_ENV !== 'production') {
          console.warn(`All tokens rate-limited. Backing off for ${Math.round(backoffMs/1000)}s until ${new Date(rateLimitedUntil).toLocaleTimeString()}`);
        }
      }
      break;
    }

    const tweets = (pageData.data || []).map(t => ({ id: t.id, text: t.text, created_at: t.created_at, lang: t.lang }));
    if (tweets.length) {
      collected.push(...tweets);
      if (!lastSinceId) lastSinceId = tweets[0].id; // seed if empty
    }
    nextToken = pageData.meta && pageData.meta.next_token ? pageData.meta.next_token : null;
    if (!nextToken) break;
    page += 1;
  }

  // Only use sample data if we have a network error, not for rate limits
  if (networkError) {
    console.log('Twitter API network error, using sample tweets');
    return generateSampleTweets();
  }
  
  // If no data collected due to rate limits, return empty array to try again later
  if (collected.length === 0) {
    console.log('No tweets collected due to rate limits - waiting for real data');
    return [];
  }

  if (collected.length) {
    // update since_id to newest id
    lastSinceId = collected[0].id;
  }
  return collected;
}

async function pollAndAnalyze() {
  if (isPolling) return;
  const now = Date.now();
  if (rateLimitedUntil && now < rateLimitedUntil) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Skipping poll due to rate limit until', new Date(rateLimitedUntil).toLocaleTimeString());
    }
    return;
  }
  isPolling = true;
  try {
    const tweets = await fetchRecentTweetsPaginated();
    
    // If no tweets due to rate limits, don't process but don't error
    if (!tweets.length) {
      console.log('No new tweets to process (rate limited or no results)');
      return;
    }
    
    const texts = tweets.map(t => t.text);
    
    let analysis;
    try {
      analysis = await analyzeTextsWithFullModel(texts);
    } catch (modelError) {
      console.warn('Python model failed, using fallback analysis:', modelError.message);
      analysis = fallbackAnalysis(texts);
    }
    
    const results = (analysis.results || []).map((r, i) => ({ tweet: tweets[i], analysis: r }));
    
    const newHighThreats = results.filter(item => 
      item.analysis.threat && item.analysis.threat.level === 'RED'
    );
    cachedTweets = [...results, ...cachedTweets].slice(0, 500); // larger cache for volume
    highThreatTweets = [...newHighThreats, ...highThreatTweets].slice(0, 100);
    
    if (newHighThreats.length > 0) {
      console.log(`🚨 Detected ${newHighThreats.length} high-threat tweets`);
    }
    
    console.log(`✅ Processed ${results.length} real tweets successfully`);
  } catch (e) {
    console.error('Twitter polling error:', e.message);
  } finally {
    isPolling = false;
  }
}

function startPolling() {
  const intervalMs = parseInt(process.env.TWITTER_POLL_INTERVAL_MS || '60000', 10); // 1 minute instead of 2
  setTimeout(pollAndAnalyze, 3000);
  setInterval(pollAndAnalyze, intervalMs);
  
  // Also try more frequently when rate limited
  setInterval(() => {
    const now = Date.now();
    if (rateLimitedUntil && now >= rateLimitedUntil) {
      console.log('Rate limit reset, attempting to fetch tweets...');
      pollAndAnalyze();
    }
  }, 30000); // Check every 30 seconds for rate limit reset
}

function getAnalyzedTweets() {
  return cachedTweets;
}

function getHighThreatTweets() {
  return highThreatTweets;
}

async function refreshNow() {
  // Force a refresh even if rate limited (but with shorter timeout)
  const originalRateLimit = rateLimitedUntil;
  rateLimitedUntil = 0; // Temporarily clear rate limit
  
  try {
    await pollAndAnalyze();
  } finally {
    // Restore rate limit if it was set
    if (originalRateLimit && originalRateLimit > Date.now()) {
      rateLimitedUntil = originalRateLimit;
    }
  }
  
  return getAnalyzedTweets();
}

function getRateLimitStatus() {
  const now = Date.now();
  const isRateLimited = rateLimitedUntil && now < rateLimitedUntil;
  const timeUntilReset = isRateLimited ? rateLimitedUntil - now : 0;
  
  return {
    isRateLimited,
    rateLimitedUntil: rateLimitedUntil ? new Date(rateLimitedUntil).toISOString() : null,
    timeUntilResetMs: timeUntilReset,
    timeUntilResetMinutes: Math.ceil(timeUntilReset / 60000),
    lastRateLimitInfo,
    tokensConfigured: getBearerTokens().length
  };
}

module.exports = { 
  startPolling, 
  getAnalyzedTweets, 
  getHighThreatTweets, 
  refreshNow,
  getRateLimitStatus 
};


