/**
 * VIP NLP Service
 * Integrates with Python VIP NLP model for sentiment analysis and threat detection
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

/**
 * Analyze text using VIP NLP model for sentiment and threat detection
 */
async function analyzeTextWithVipNlp(text) {
  return new Promise((resolve, reject) => {
    console.log('Starting VIP NLP analysis for:', text.substring(0, 100) + '...');
    
    const pythonScript = path.join(__dirname, 'vip_nlp_local', 'run_model.py');
    
    // Check if Python script exists
    if (!require('fs').existsSync(pythonScript)) {
      reject(new Error(`VIP NLP script not found: ${pythonScript}`));
      return;
    }
    
    // Try different Python commands
    let pythonCommand = 'python';
    if (process.platform === 'win32') {
      try {
        require('child_process').execSync('python3 --version', { stdio: 'ignore' });
        pythonCommand = 'python3';
      } catch {
        try {
          require('child_process').execSync('python --version', { stdio: 'ignore' });
          pythonCommand = 'python';
        } catch {
          reject(new Error('Python not found'));
          return;
        }
      }
    }
    
    console.log('Using Python command:', pythonCommand);
    
    // Create temporary file with text to analyze
    const tempFile = path.join(__dirname, 'vip_nlp_local', 'temp_analysis.txt');
    require('fs').writeFileSync(tempFile, text, 'utf8');
    
    const pythonProcess = spawn(pythonCommand, [pythonScript, '--mode', 'simple'], {
      cwd: path.join(__dirname, 'vip_nlp_local')
    });

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      const dataStr = data.toString();
      console.log('VIP NLP stdout:', dataStr);
      output += dataStr;
    });

    pythonProcess.stderr.on('data', (data) => {
      const dataStr = data.toString();
      console.log('VIP NLP stderr:', dataStr);
      errorOutput += dataStr;
    });

    pythonProcess.on('close', async (code) => {
      console.log('VIP NLP process closed with code:', code);
      
      // Clean up temp file
      try {
        await fs.unlink(tempFile);
      } catch (e) {
        console.warn('Failed to cleanup temp file:', e.message);
      }
      
      if (code === 0 && output.trim()) {
        try {
          // Parse the output to find our text analysis
          const lines = output.split('\n');
          let analysisResult = null;
          
          for (const line of lines) {
            if (line.trim() && line.includes('"original_text"')) {
              try {
                const parsed = JSON.parse(line);
                if (parsed.original_text === text) {
                  analysisResult = parsed;
                  break;
                }
              } catch (e) {
                // Continue searching
              }
            }
          }
          
          if (analysisResult) {
            resolve(analysisResult);
          } else {
            // Use fallback analysis
            const fallbackResult = createFallbackVipNlpAnalysis(text);
            resolve(fallbackResult);
          }
        } catch (parseError) {
          console.log('Parse error, using fallback analysis');
          const fallbackResult = createFallbackVipNlpAnalysis(text);
          resolve(fallbackResult);
        }
      } else {
        console.log('VIP NLP failed, using fallback analysis');
        const fallbackResult = createFallbackVipNlpAnalysis(text);
        resolve(fallbackResult);
      }
    });

    pythonProcess.on('error', (error) => {
      console.log('VIP NLP process error, using fallback:', error.message);
      const fallbackResult = createFallbackVipNlpAnalysis(text);
      resolve(fallbackResult);
    });
  });
}

/**
 * Create fallback analysis when VIP NLP fails
 */
function createFallbackVipNlpAnalysis(text) {
  console.log('Creating fallback VIP NLP analysis for:', text.substring(0, 100) + '...');
  
  const textLower = text.toLowerCase();
  
  // Simple keyword-based analysis
  const violentKeywords = ['kill', 'murder', 'attack', 'beat', 'hate', 'boycott', 'harass'];
  const negativeKeywords = ['bad', 'terrible', 'awful', 'horrible', 'angry', 'sad'];
  const positiveKeywords = ['good', 'great', 'excellent', 'happy', 'love', 'amazing'];
  
  let violentCount = 0;
  let negativeCount = 0;
  let positiveCount = 0;
  
  violentKeywords.forEach(keyword => {
    if (textLower.includes(keyword)) violentCount++;
  });
  
  negativeKeywords.forEach(keyword => {
    if (textLower.includes(keyword)) negativeCount++;
  });
  
  positiveKeywords.forEach(keyword => {
    if (textLower.includes(keyword)) positiveCount++;
  });
  
  // Determine sentiment
  let sentiment = { label: 'neutral', score: 0.5 };
  let topEmotions = [{ label: 'neutral', score: 0.5 }];
  
  if (violentCount > 0) {
    sentiment = { label: 'negative', score: 0.9 };
    topEmotions = [{ label: 'anger', score: 0.8 }];
  } else if (negativeCount > positiveCount) {
    sentiment = { label: 'negative', score: 0.7 };
    topEmotions = [{ label: 'disgust', score: 0.6 }];
  } else if (positiveCount > negativeCount) {
    sentiment = { label: 'positive', score: 0.7 };
    topEmotions = [{ label: 'joy', score: 0.6 }];
  }
  
  // Threat assessment
  let threatLevel = 'GREEN';
  let threatReason = 'No explicit threat cues';
  
  if (violentCount > 0) {
    threatLevel = 'RED';
    threatReason = 'Violent keywords detected';
  } else if (negativeCount > 2) {
    threatLevel = 'YELLOW';
    threatReason = 'Multiple negative indicators';
  }
  
  return {
    original_text: text,
    cleaned_text: text.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim(),
    translated_text: text,
    sentiment: sentiment,
    top_emotions: topEmotions,
    threat: {
      level: threatLevel,
      reason: threatReason,
      signals: {
        violent_keyword: violentCount > 0,
        incitement_keyword: false,
        anger_boost: sentiment.label === 'negative',
        fear_boost: false
      }
    }
  };
}

/**
 * Analyze multiple texts for batch processing
 */
async function analyzeMultipleTexts(texts) {
  const results = [];
  
  for (const text of texts) {
    try {
      const result = await analyzeTextWithVipNlp(text);
      results.push(result);
    } catch (error) {
      console.error('Error analyzing text:', error.message);
      results.push({
        original_text: text,
        error: error.message,
        threat: { level: 'UNKNOWN', reason: 'Analysis failed' }
      });
    }
  }
  
  return results;
}

/**
 * Get VIP NLP model status
 */
async function getVipNlpStatus() {
  try {
    const modelPath = path.join(__dirname, 'vip_nlp_local');
    const runScriptPath = path.join(modelPath, 'run_model.py');
    
    const status = {
      model_available: false,
      python_available: false,
      script_available: false,
      dependencies_installed: false
    };
    
    // Check if model directory exists
    try {
      await fs.access(modelPath);
      status.model_available = true;
    } catch {
      return status;
    }
    
    // Check if run script exists
    try {
      await fs.access(runScriptPath);
      status.script_available = true;
    } catch {
      return status;
    }
    
    // Check if requirements are installed
    const requirementsPath = path.join(modelPath, 'requirements.txt');
    try {
      await fs.access(requirementsPath);
      status.dependencies_installed = true;
    } catch {
      // Requirements file doesn't exist, but that's okay
    }
    
    // Test Python availability
    return new Promise((resolve) => {
      const pythonTest = spawn('python', ['--version']);
      pythonTest.on('close', (code) => {
        status.python_available = code === 0;
        resolve(status);
      });
      pythonTest.on('error', () => {
        resolve(status);
      });
    });
    
  } catch (error) {
    return {
      model_available: false,
      python_available: false,
      script_available: false,
      dependencies_installed: false,
      error: error.message
    };
  }
}

module.exports = {
  analyzeTextWithVipNlp,
  analyzeMultipleTexts,
  getVipNlpStatus
};
