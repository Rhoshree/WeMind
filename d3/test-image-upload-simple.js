const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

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
    cb(null, 'test-image-' + uniqueSuffix + path.extname(file.originalname));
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
app.use(express.static('.'));

// Test image upload endpoint
app.post('/test-upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    console.log('File uploaded successfully:', {
      originalname: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path
    });

    // Check if file exists
    if (!fs.existsSync(req.file.path)) {
      return res.status(400).json({ error: 'Uploaded file not found' });
    }

    const stats = fs.statSync(req.file.path);
    console.log('File stats:', stats);

    // Simulate AI analysis
    const analysisResult = {
      success: true,
      analysis: {
        overall: {
          overall_score: 0.2,
          is_ai_generated: false,
          confidence: 0.8
        },
        metadata: {
          has_exif: false,
          software_indicators: [],
          creation_tools: []
        },
        visual: {
          artifacts: [],
          patterns: [],
          quality_score: 0.9
        }
      },
      filename: req.file.originalname,
      timestamp: new Date().toISOString()
    };

    // Clean up uploaded file
    try {
      fs.unlinkSync(req.file.path);
      console.log('Uploaded file cleaned up');
    } catch (cleanupError) {
      console.warn('Failed to cleanup uploaded file:', cleanupError);
    }

    res.json(analysisResult);

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
        console.log('Uploaded file cleaned up after error');
      } catch (cleanupError) {
        console.warn('Failed to cleanup uploaded file after error:', cleanupError);
      }
    }
    
    res.status(500).json({ 
      error: 'Failed to process image',
      details: error.message 
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Image upload test server is running',
    timestamp: new Date().toISOString()
  });
});

// Simple test page
app.get('/test', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>Image Upload Test</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .upload-area { 
            border: 2px dashed #ccc; 
            padding: 40px; 
            text-align: center; 
            cursor: pointer;
            margin: 20px 0;
        }
        .upload-area:hover { border-color: #007bff; }
        .upload-area.dragover { border-color: #007bff; background-color: #f8f9fa; }
        .result { margin: 20px 0; padding: 20px; background-color: #f8f9fa; }
        .success { background-color: #d4edda; border: 1px solid #c3e6cb; }
        .error { background-color: #f8d7da; border: 1px solid #f5c6cb; }
    </style>
</head>
<body>
    <h1>Image Upload Test</h1>
    <p>This is a simple test to verify image upload functionality.</p>
    
    <div class="upload-area" onclick="document.getElementById('imageInput').click()">
        <p>Click here to select an image or drag & drop</p>
        <p><small>Supported formats: JPEG, PNG, GIF, BMP, TIFF (max 10MB)</small></p>
    </div>
    
    <input type="file" id="imageInput" accept="image/*" style="display: none;">
    
    <div id="result" class="result" style="display: none;"></div>
    
    <script>
        const uploadArea = document.querySelector('.upload-area');
        const imageInput = document.getElementById('imageInput');
        const resultDiv = document.getElementById('result');
        
        // Click to upload
        uploadArea.addEventListener('click', () => {
            imageInput.click();
        });
        
        // File input change
        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleImageUpload(e.target.files[0]);
            }
        });
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('image/')) {
                handleImageUpload(files[0]);
            } else {
                showResult('Please select a valid image file', 'error');
            }
        });
        
        async function handleImageUpload(file) {
            if (!file.type.startsWith('image/')) {
                showResult('Please select a valid image file', 'error');
                return;
            }
            
            if (file.size > 10 * 1024 * 1024) {
                showResult('Image file is too large. Maximum size is 10MB', 'error');
                return;
            }
            
            showResult('Uploading and analyzing image...', 'info');
            
            try {
                const formData = new FormData();
                formData.append('image', file);
                
                const response = await fetch('/test-upload', {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to analyze image');
                }
                
                const result = await response.json();
                showResult('Image analysis completed successfully!', 'success');
                console.log('Analysis result:', result);
                
            } catch (error) {
                console.error('Error:', error);
                showResult('Analysis failed: ' + error.message, 'error');
            }
        }
        
        function showResult(message, type) {
            resultDiv.style.display = 'block';
            resultDiv.className = 'result ' + type;
            resultDiv.innerHTML = '<h3>' + message + '</h3>';
        }
    </script>
</body>
</html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log('✅ Image upload test server running on port', PORT);
  console.log('📝 Test page: http://localhost:' + PORT + '/test');
  console.log('🔍 Health check: http://localhost:' + PORT + '/health');
  console.log('');
  console.log('🧪 Test the image upload functionality');
  console.log('Press Ctrl+C to stop the server');
});
