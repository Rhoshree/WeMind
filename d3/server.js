const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const dotenv = require('dotenv');
// Load config.env explicitly so local env works out of the box
dotenv.config({ path: path.join(__dirname, 'config.env') });

const app = express();
const PORT = process.env.PORT || 4000;

// Disable etag/caching for APIs to avoid 304 on dynamic data
app.set('etag', false);
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('Surrogate-Control', 'no-store');
  }
  next();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory
const { analyzeTextsWithPython } = require('./modelService');
const { startPolling, getAnalyzedTweets, getHighThreatTweets, refreshNow, getRateLimitStatus } = require('./twitterService');
const { upload, analyzeImage, getDetectorStatus, ensureUploadsDir } = require('./aiDetectorService');
const { analyzeTwitterAccount, analyzeMultipleAccounts, getFakeAccountDetectorStatus, searchFakeAccounts } = require('./fakeAccountService');
const threatDetectionService = require('./threatDetectionService');
const vipNlpService = require('./vipNlpService');

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wemind';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB successfully');
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
});

// User Schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: null
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'WeMind API is running',
    timestamp: new Date().toISOString()
  });
});

// User Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'Username, email, and password are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(409).json({ 
        error: 'User with this email or username already exists' 
      });
    }

    // Create new user (force role to 'user')
    const user = new User({
      username,
      email,
      password,
      role: 'user'
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        username: user.username, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({ 
        error: 'User with this email or username already exists' 
      });
    }
    
    res.status(500).json({ 
      error: 'Internal server error during signup' 
    });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('Login request received:', { 
      body: req.body, 
      timestamp: new Date().toISOString()
    });

    const { email, identifier, password } = req.body;
    const rawIdentifier = (identifier || email || '').toString().trim();

    // Validation
    if (!rawIdentifier || !password) {
      console.log('Login validation failed: missing identifier or password');
      return res.status(400).json({ 
        error: 'Email/Username and password are required' 
      });
    }

    console.log('Looking up user with identifier:', rawIdentifier);

    // Determine lookup by email or username
    let user;
    if (rawIdentifier.includes('@')) {
      user = await User.findOne({ email: rawIdentifier.toLowerCase() });
      console.log('Searching by email:', rawIdentifier.toLowerCase());
    } else {
      user = await User.findOne({ username: rawIdentifier });
      console.log('Searching by username:', rawIdentifier);
    }
    
    if (!user) {
      console.log('User not found for identifier:', rawIdentifier);
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    console.log('User found:', { id: user._id, username: user.username, email: user.email, role: user.role });

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password validation result:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('Invalid password for user:', user.username);
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        username: user.username, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('Login successful for user:', user.username);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Internal server error during login',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user profile (protected route)
app.get('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// Analyze texts with VIP NLP model (admin only)
app.post('/api/admin/analyze-texts', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const texts = Array.isArray(req.body.texts) ? req.body.texts : [];
    if (!texts.length) {
      return res.status(400).json({ error: 'texts must be a non-empty array of strings' });
    }

    const result = await analyzeTextsWithPython(texts);
    return res.json(result);
  } catch (error) {
    console.error('Analyze texts error:', error);
    return res.status(500).json({ error: 'Failed to analyze texts', details: error.message });
  }
});

// Get analyzed tweets (admin only)
app.get('/api/admin/analyzed-tweets', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const items = getAnalyzedTweets();
    res.json({ items });
  } catch (error) {
    console.error('Get analyzed tweets error:', error);
    res.status(500).json({ error: 'Failed to get analyzed tweets' });
  }
});

// Get high-threat tweets (admin only)
app.get('/api/admin/high-threat-tweets', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const items = getHighThreatTweets();
    res.json({ items });
  } catch (error) {
    console.error('Get high-threat tweets error:', error);
    res.status(500).json({ error: 'Failed to get high-threat tweets' });
  }
});

// Force refresh analyzed tweets (admin only)
app.post('/api/admin/analyzed-tweets/refresh', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const items = await refreshNow();
    res.json({ items });
  } catch (error) {
    console.error('Refresh analyzed tweets error:', error);
    res.status(500).json({ error: 'Failed to refresh tweets' });
  }
});

// Get Twitter API rate limit status (admin only)
app.get('/api/admin/twitter-status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const status = getRateLimitStatus();
    res.json(status);
  } catch (error) {
    console.error('Get Twitter status error:', error);
    res.status(500).json({ error: 'Failed to get Twitter status' });
  }
});

// AI Detector endpoints
// Get AI detector status (admin only)
app.get('/api/admin/ai-detector-status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const status = await getDetectorStatus();
    res.json(status);
  } catch (error) {
    console.error('Get AI detector status error:', error);
    res.status(500).json({ error: 'Failed to get AI detector status' });
  }
});

// Upload and analyze image (admin only)
app.post('/api/admin/analyze-image', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const imagePath = req.file.path;
    console.log('Analyzing image:', imagePath);
    console.log('File details:', {
      originalname: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path
    });

    // Check if file exists and is accessible
    try {
      const fs = require('fs');
      if (!fs.existsSync(imagePath)) {
        throw new Error(`Uploaded file not found at path: ${imagePath}`);
      }
      
      const stats = fs.statSync(imagePath);
      console.log('File stats:', stats);
      
      if (stats.size === 0) {
        throw new Error('Uploaded file is empty');
      }
    } catch (fileError) {
      console.error('File validation error:', fileError);
      return res.status(400).json({ 
        error: 'Invalid uploaded file',
        details: fileError.message 
      });
    }

    // Analyze the image
    console.log('Starting image analysis...');
    const analysisResult = await analyzeImage(imagePath);
    console.log('Analysis completed:', analysisResult);
    
    // Clean up uploaded file after analysis
    try {
      const fs = require('fs').promises;
      await fs.unlink(imagePath);
      console.log('Uploaded file cleaned up successfully');
    } catch (cleanupError) {
      console.warn('Failed to cleanup uploaded file:', cleanupError);
    }

    res.json({
      success: true,
      analysis: analysisResult,
      filename: req.file.originalname,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Image analysis error:', error);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        const fs = require('fs').promises;
        await fs.unlink(req.file.path);
        console.log('Uploaded file cleaned up after error');
      } catch (cleanupError) {
        console.warn('Failed to cleanup uploaded file after error:', cleanupError);
      }
    }
    
    res.status(500).json({ 
      error: 'Failed to analyze image',
      details: error.message 
    });
  }
});

// Fake Account Detection endpoints (admin only)
app.get('/api/admin/fake-account-detector-status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const status = await getFakeAccountDetectorStatus();
    res.json(status);
  } catch (error) {
    console.error('Get fake account detector status error:', error);
    res.status(500).json({ error: 'Failed to get fake account detector status' });
  }
});

// Analyze single Twitter account for fake account detection
app.post('/api/admin/analyze-twitter-account', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    console.log('Fake account analysis request received:', req.body);
    const { username, name, description } = req.body;
    
    if (!username || !description) {
      return res.status(400).json({ error: 'Username and description are required' });
    }

    const accountData = { username, name, description };
    console.log('Analyzing account data:', accountData);
    
    const analysisResult = await analyzeTwitterAccount(accountData);
    console.log('Analysis completed successfully:', analysisResult);
    
    res.json({
      success: true,
      analysis: analysisResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Twitter account analysis error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to analyze Twitter account',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Analyze multiple Twitter accounts in batch
app.post('/api/admin/analyze-twitter-accounts-batch', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { accounts } = req.body;
    
    if (!accounts || !Array.isArray(accounts) || accounts.length === 0) {
      return res.status(400).json({ error: 'Accounts array is required' });
    }

    const analysisResults = await analyzeMultipleAccounts(accounts);
    
    res.json({
      success: true,
      results: analysisResults,
      total_analyzed: accounts.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Batch Twitter account analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze Twitter accounts',
      details: error.message 
    });
  }
});

// Search for potential fake accounts on Twitter
app.post('/api/admin/search-fake-accounts', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { query, maxResults } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchResults = await searchFakeAccounts(query, maxResults || 50);
    
    res.json({
      success: true,
      search: searchResults,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Fake account search error:', error);
    res.status(500).json({ 
      error: 'Failed to search for fake accounts',
      details: error.message 
    });
  }
});

// Create admin user (for first-time setup) - protected by setup key
app.post('/api/admin/create-admin', async (req, res) => {
  try {
    const { username, email, password, setupKey } = req.body;

    // Verify setup key
    if (!setupKey || setupKey !== (process.env.ADMIN_SETUP_KEY || '')) {
      return res.status(403).json({ error: 'Invalid or missing setup key' });
    }

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'Username, email, and password are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(409).json({ 
        error: 'User with this email or username already exists' 
      });
    }

    // Create admin user
    const admin = new User({
      username,
      email,
      password,
      role: 'admin'
    });

    await admin.save();

    res.status(201).json({
      message: 'Admin user created successfully',
      user: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt
      }
    });
  } catch (error) {
    console.error('Create admin error:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({ 
        error: 'User with this email or username already exists' 
      });
    }
    
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

// ========================================
// THREAT DETECTION ENDPOINTS
// ========================================

// Get threat detection status
app.get('/api/admin/threat-detection-status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const status = threatDetectionService.getThreatDetectionStatus();
    res.json(status);

  } catch (error) {
    console.error('Threat detection status error:', error);
    res.status(500).json({ 
      error: 'Failed to get threat detection status',
      details: error.message 
    });
  }
});

// Start threat detection
app.post('/api/admin/start-threat-detection', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    await threatDetectionService.startThreatDetection();
    res.json({ 
      success: true, 
      message: 'Threat detection started successfully' 
    });

  } catch (error) {
    console.error('Start threat detection error:', error);
    res.status(500).json({ 
      error: 'Failed to start threat detection',
      details: error.message 
    });
  }
});

// Stop threat detection
app.post('/api/admin/stop-threat-detection', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    threatDetectionService.stopThreatDetection();
    res.json({ 
      success: true, 
      message: 'Threat detection stopped successfully' 
    });

  } catch (error) {
    console.error('Stop threat detection error:', error);
    res.status(500).json({ 
      error: 'Failed to stop threat detection',
      details: error.message 
    });
  }
});

// Get all detected threats
app.get('/api/admin/detected-threats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const threats = threatDetectionService.getDetectedThreats();
    res.json({ 
      success: true, 
      threats: threats,
      total: threats.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Get detected threats error:', error);
    res.status(500).json({ 
      error: 'Failed to get detected threats',
      details: error.message 
    });
  }
});

// Manually analyze text for threats
app.post('/api/admin/analyze-text-threats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { text } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const threat = await threatDetectionService.analyzeTextForThreats(text.trim());
    
    res.json({
      success: true,
      threat: threat,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Text threat analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze text for threats',
      details: error.message 
    });
  }
});

// Clear all threats
app.post('/api/admin/clear-threats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    threatDetectionService.clearAllThreats();
    res.json({ 
      success: true, 
      message: 'All threats cleared successfully' 
    });

  } catch (error) {
    console.error('Clear threats error:', error);
    res.status(500).json({ 
      error: 'Failed to clear threats',
      details: error.message 
    });
  }
});

// Get VIP NLP model status
app.get('/api/admin/vip-nlp-status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const status = await vipNlpService.getVipNlpStatus();
    res.json(status);

  } catch (error) {
    console.error('VIP NLP status error:', error);
    res.status(500).json({ 
      error: 'Failed to get VIP NLP status',
      details: error.message 
    });
  }
});

// ========================================
// END THREAT DETECTION ENDPOINTS
// ========================================

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

// Start Twitter polling if any token(s) present
if (process.env.TWITTER_BEARER_TOKEN || (process.env.TWITTER_BEARER_TOKENS && process.env.TWITTER_BEARER_TOKENS.trim())) {
  console.log('Twitter polling enabled');
  startPolling();
}
