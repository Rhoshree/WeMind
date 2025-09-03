const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const app = express();
const PORT = 4001;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'debug-image-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|bmp|tiff/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

app.use(express.json());

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Debug server is running', timestamp: new Date().toISOString() });
});

// Test Python script
app.get('/test-python', async (req, res) => {
  try {
    const pythonScript = path.join(__dirname, 'AI_detector', 'AI detector', 'simple_ai_detector.py');
    
    if (!fs.existsSync(pythonScript)) {
      return res.json({ error: 'Python script not found', path: pythonScript });
    }
    
    // Test Python script
    const result = await testPythonScript(pythonScript);
    res.json(result);
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Test image analysis
app.post('/test-analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    
    const imagePath = req.file.path;
    console.log('Testing image analysis for:', imagePath);
    
    // Test Python analysis
    const pythonResult = await testPythonAnalysis(imagePath);
    
    // Clean up
    try {
      fs.unlinkSync(imagePath);
    } catch (e) {
      console.warn('Failed to cleanup:', e.message);
    }
    
    res.json({
      success: true,
      python_result: pythonResult,
      file_info: {
        originalname: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
        path: req.file.path
      }
    });
    
  } catch (error) {
    console.error('Test analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

async function testPythonScript(scriptPath) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python', [scriptPath, '--help'], {
      cwd: path.dirname(scriptPath)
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
      if (code === 0) {
        resolve({ success: true, output: output.trim() });
      } else {
        reject(new Error(`Python script failed with code ${code}: ${errorOutput}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
}

async function testPythonAnalysis(imagePath) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, 'AI_detector', 'AI detector', 'simple_ai_detector.py');
    const pythonProcess = spawn('python', [pythonScript, '--analyze', imagePath], {
      cwd: path.dirname(pythonScript)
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
      if (code === 0 && output.trim()) {
        try {
          const result = JSON.parse(output);
          resolve(result);
        } catch (parseError) {
          resolve({ raw_output: output, parse_error: parseError.message });
        }
      } else {
        reject(new Error(`Python analysis failed with code ${code}: ${errorOutput}`));
      }
    });
    
    pythonProcess.on('error', (error) => {
      reject(new Error(`Failed to start Python analysis: ${error.message}`));
    });
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`🔍 Debug server running on http://localhost:${PORT}`);
  console.log('📝 Test endpoints:');
  console.log(`   GET  /test - Server status`);
  console.log(`   GET  /test-python - Test Python script`);
  console.log(`   POST /test-analyze - Test image analysis (send image file)`);
  console.log('');
  console.log('🧪 To test image analysis, send a POST request to /test-analyze with an image file');
  console.log('   Example: curl -X POST -F "image=@test.jpg" http://localhost:4001/test-analyze');
});
