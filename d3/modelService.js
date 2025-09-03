const { spawn } = require('child_process');
const path = require('path');

/**
 * Calls the Python API shim with an array of texts and returns parsed results.
 * Uses the simplified pipeline that avoids heavy downloads.
 * @param {string[]} texts
 * @returns {Promise<object>} { results: Array<...> }
 */
function analyzeTextsWithPython(texts) {
  return new Promise((resolve, reject) => {
    const pythonExecutable = process.env.PYTHON_PATH || 'python';
    const shimPath = path.join(__dirname, 'vip_nlp_local', 'api_shim.py');

    const py = spawn(pythonExecutable, [shimPath]);
    let stdout = '';
    let stderr = '';
    let timeoutId;

    // Set a timeout to prevent hanging
    timeoutId = setTimeout(() => {
      py.kill('SIGTERM');
      reject(new Error('Python model timeout - using fallback analysis'));
    }, 30000); // 30 second timeout

    py.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    py.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    py.on('error', (err) => {
      clearTimeout(timeoutId);
      reject(new Error(`Failed to start Python process: ${err.message}`));
    });

    py.on('close', (code) => {
      clearTimeout(timeoutId);
      if (code !== 0 && !stdout) {
        return reject(new Error(`Python exited with code ${code}: ${stderr}`));
      }
      try {
        const parsed = JSON.parse(stdout);
        if (parsed && parsed.error) {
          return reject(new Error(`Python error: ${parsed.error}`));
        }
        resolve(parsed);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${e.message}. Output: ${stdout}\nStderr: ${stderr}`));
      }
    });

    // Write payload to stdin
    const payload = JSON.stringify({ texts: Array.isArray(texts) ? texts : [] });
    py.stdin.write(payload);
    py.stdin.end();
  });
}

/**
 * Calls the full VIP NLP model API shim with an array of texts and returns parsed results.
 * Uses the complete AI pipeline with translation and emotion analysis.
 * @param {string[]} texts
 * @returns {Promise<object>} { results: Array<...> }
 */
function analyzeTextsWithFullModel(texts) {
  return new Promise((resolve, reject) => {
    const pythonExecutable = process.env.PYTHON_PATH || 'python';
    const shimPath = path.join(__dirname, 'vip_nlp_local', 'api_shim_full.py');

    const py = spawn(pythonExecutable, [shimPath]);
    let stdout = '';
    let stderr = '';
    let timeoutId;

    // Set a timeout to prevent hanging
    timeoutId = setTimeout(() => {
      py.kill('SIGTERM');
      reject(new Error('Python model timeout - using fallback analysis'));
    }, 30000); // 30 second timeout

    py.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    py.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    py.on('error', (err) => {
      clearTimeout(timeoutId);
      reject(new Error(`Failed to start Python process: ${err.message}`));
    });

    py.on('close', (code) => {
      clearTimeout(timeoutId);
      if (code !== 0 && !stdout) {
        return reject(new Error(`Python exited with code ${code}: ${stderr}`));
      }
      try {
        const parsed = JSON.parse(stdout);
        if (parsed && parsed.error) {
          return reject(new Error(`Python error: ${parsed.error}`));
        }
        resolve(parsed);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${e.message}. Output: ${stdout}\nStderr: ${stderr}`));
      }
    });

    // Write payload to stdin
    const payload = JSON.stringify({ texts: Array.isArray(texts) ? texts : [] });
    py.stdin.write(payload);
    py.stdin.end();
  });
}

/**
 * Fallback analysis when Python model is unavailable
 * Provides basic sentiment and threat assessment
 */
function fallbackAnalysis(texts) {
  const results = texts.map(text => {
    const lowerText = text.toLowerCase();
    
    // Simple sentiment analysis
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'love', 'happy', 'joy'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'angry', 'sad', 'disappointed', 'horrible', 'worst'];
    const threatWords = ['kill', 'murder', 'bomb', 'attack', 'violence', 'threat', 'danger', 'harm', 'destroy'];
    
    let sentiment = 'neutral';
    let sentimentScore = 0;
    
    positiveWords.forEach(word => {
      if (lowerText.includes(word)) sentimentScore += 1;
    });
    negativeWords.forEach(word => {
      if (lowerText.includes(word)) sentimentScore -= 1;
    });
    
    if (sentimentScore > 0) sentiment = 'positive';
    else if (sentimentScore < 0) sentiment = 'negative';
    
    // Simple threat assessment
    let threatLevel = 'GREEN';
    let threatScore = 0;
    
    threatWords.forEach(word => {
      if (lowerText.includes(word)) threatScore += 1;
    });
    
    if (threatScore > 0) {
      threatLevel = threatScore > 2 ? 'RED' : 'YELLOW';
    }
    
    return {
      original_text: text,
      cleaned_text: text,
      translated_text: text,
      sentiment: {
        label: sentiment,
        score: sentimentScore
      },
      top_emotions: [
        { emotion: sentiment, score: Math.abs(sentimentScore) }
      ],
      threat: {
        level: threatLevel,
        score: threatScore,
        reasons: threatScore > 0 ? ['Contains potential threat keywords'] : []
      }
    };
  });
  
  return { results };
}

module.exports = {
  analyzeTextsWithPython,
  analyzeTextsWithFullModel,
  fallbackAnalysis,
};


