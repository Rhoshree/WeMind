/**
 * Fake Account Detection Service
 * Integrates with Python fake account detection model and Twitter API
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

/**
 * Analyze Twitter account for fake account detection
 */
async function analyzeTwitterAccount(accountData) {
  return new Promise((resolve, reject) => {
    console.log('Starting fake account analysis for:', accountData);
    
    const pythonScript = path.join(__dirname, 'fake_acc', 'fake_account_analyzer.py');
    
    // Check if Python script exists
    if (!require('fs').existsSync(pythonScript)) {
      reject(new Error(`Python script not found: ${pythonScript}`));
      return;
    }
    
    // Create temporary file with account data
    const tempFile = path.join(__dirname, 'temp_account_data.json');
    
    fs.writeFile(tempFile, JSON.stringify(accountData))
      .then(() => {
        console.log('Created temp file:', tempFile);
        
        const pythonProcess = spawn('python', [pythonScript, '--analyze', tempFile], {
          cwd: path.join(__dirname, 'fake_acc')
        });

        let output = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
          output += data.toString();
          console.log('Python stdout:', data.toString());
        });

        pythonProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
          console.log('Python stderr:', data.toString());
        });

        pythonProcess.on('close', async (code) => {
          console.log('Python process closed with code:', code);
          console.log('Output:', output);
          console.log('Error output:', errorOutput);
          
          // Clean up temp file
          try {
            await fs.unlink(tempFile);
            console.log('Temp file cleaned up');
          } catch (cleanupError) {
            console.warn('Failed to cleanup temp file:', cleanupError);
          }

          if (code === 0) {
            try {
              const result = JSON.parse(output);
              console.log('Parsed result:', result);
              resolve(result);
            } catch (parseError) {
              console.log('Parse error, returning raw output');
              resolve({
                success: true,
                analysis: output,
                raw_output: output,
                message: 'Analysis completed successfully'
              });
            }
          } else {
            const error = new Error(`Python process exited with code ${code}: ${errorOutput}`);
            console.error('Analysis failed:', error);
            reject(error);
          }
        });

        pythonProcess.on('error', (error) => {
          console.error('Failed to start Python process:', error);
          reject(new Error(`Failed to start Python process: ${error.message}`));
        });
      })
      .catch((error) => {
        console.error('Failed to create temp file:', error);
        reject(error);
      });
  });
}

/**
 * Batch analyze multiple Twitter accounts
 */
async function analyzeMultipleAccounts(accountsList) {
  console.log('Starting batch analysis for', accountsList.length, 'accounts');
  const results = [];
  
  for (const account of accountsList) {
    try {
      const analysis = await analyzeTwitterAccount(account);
      results.push({
        account: account,
        analysis: analysis,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to analyze account:', account, error);
      results.push({
        account: account,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
  
  return {
    success: true,
    total_accounts: accountsList.length,
    successful_analyses: results.filter(r => !r.error).length,
    failed_analyses: results.filter(r => r.error).length,
    results: results,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get fake account detection model status
 */
async function getFakeAccountDetectorStatus() {
  return new Promise((resolve, reject) => {
    console.log('Checking fake account detector status...');
    
    const pythonScript = path.join(__dirname, 'fake_acc', 'fake_account_analyzer.py');
    
    if (!require('fs').existsSync(pythonScript)) {
      resolve({
        status: 'error',
        model_loaded: false,
        error: 'Python script not found'
      });
      return;
    }
    
    const pythonProcess = spawn('python', [pythonScript, '--status'], {
      cwd: path.join(__dirname, 'fake_acc')
    });

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', (code) => {
      console.log('Status check completed with code:', code);
      if (code === 0) {
        try {
          const result = JSON.parse(output);
          resolve(result);
        } catch (parseError) {
          resolve({
            status: 'ready',
            model_loaded: true,
            message: 'Fake account detector is ready',
            raw_output: output
          });
        }
      } else {
        resolve({
          status: 'error',
          model_loaded: false,
          error: errorOutput || 'Unknown error'
        });
      }
    });

    pythonProcess.on('error', (error) => {
      console.error('Status check failed:', error);
      resolve({
        status: 'error',
        model_loaded: false,
        error: error.message
      });
    });
  });
}

/**
 * Search for potential fake accounts using Twitter API
 */
async function searchFakeAccounts(searchQuery, maxResults = 50) {
  console.log('Searching for fake accounts with query:', searchQuery);
  
  try {
    // For now, return mock data structure
    // In the future, this would integrate with Twitter API
    return {
      success: true,
      query: searchQuery,
      results: [],
      total_found: 0,
      message: 'Twitter API integration not yet implemented',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Search failed:', error);
    return {
      success: false,
      error: error.message,
      query: searchQuery,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = {
  analyzeTwitterAccount,
  analyzeMultipleAccounts,
  getFakeAccountDetectorStatus,
  searchFakeAccounts
};
