/**
 * Test script to debug image upload functionality
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 4001;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    // Ensure uploads directory exists
    fs.mkdir(uploadDir, { recursive: true })
      .then(() => cb(null, uploadDir))
      .catch(err => cb(err));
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

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Test endpoint
app.post('/test-upload', upload.single('image'), async (req, res) => {
  try {
    console.log('File received:', req.file);
    
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const imagePath = req.file.path;
    console.log('Image saved to:', imagePath);
    
    // Check if file exists
    try {
      await fs.access(imagePath);
      console.log('File exists and is accessible');
    } catch (error) {
      console.error('File access error:', error);
      return res.status(500).json({ error: 'File not accessible after upload' });
    }

    // Get file stats
    const stats = await fs.stat(imagePath);
    console.log('File size:', stats.size, 'bytes');

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      file: {
        originalname: req.file.originalname,
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Upload failed',
      details: error.message 
    });
  }
});

// Simple HTML test page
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
                margin: 20px 0;
                cursor: pointer;
            }
            .upload-area:hover { border-color: #666; }
            #result { margin-top: 20px; padding: 10px; border-radius: 4px; }
            .success { background: #d4edda; color: #155724; }
            .error { background: #f8d7da; color: #721c24; }
        </style>
    </head>
    <body>
        <h1>Image Upload Test</h1>
        <p>This is a simple test to debug image upload functionality.</p>
        
        <div class="upload-area" onclick="document.getElementById('imageInput').click()">
            <p>Click here to select an image file</p>
            <input type="file" id="imageInput" accept="image/*" style="display: none;">
        </div>
        
        <div id="result"></div>
        
        <script>
            document.getElementById('imageInput').addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                
                const resultDiv = document.getElementById('result');
                resultDiv.innerHTML = 'Uploading...';
                resultDiv.className = '';
                
                try {
                    const formData = new FormData();
                    formData.append('image', file);
                    
                    const response = await fetch('/test-upload', {
                        method: 'POST',
                        body: formData
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        resultDiv.innerHTML = \`
                            <strong>Success!</strong><br>
                            File: \${result.file.originalname}<br>
                            Size: \${result.file.size} bytes<br>
                            Saved to: \${result.file.path}
                        \`;
                        resultDiv.className = 'success';
                    } else {
                        throw new Error(result.error);
                    }
                } catch (error) {
                    resultDiv.innerHTML = \`<strong>Error:</strong> \${error.message}\`;
                    resultDiv.className = 'error';
                }
            });
        </script>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(\`Test server running on port \${PORT}\`);
  console.log(\`Visit http://localhost:\${PORT}/test to test image upload\`);
});

// Add CORS middleware
function cors(req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
}
