const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/truthguard';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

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

// Test fake account analysis endpoint
app.post('/api/admin/analyze-twitter-account', async (req, res) => {
  try {
    console.log('Fake account analysis request received:', req.body);
    
    const { username, name, description } = req.body;
    
    if (!username || !description) {
      return res.status(400).json({ error: 'Username and description are required' });
    }

    // Import the fake account service
    const { analyzeTwitterAccount } = require('./fakeAccountService');
    
    const accountData = { username, name, description };
    const analysisResult = await analyzeTwitterAccount(accountData);
    
    console.log('Analysis completed successfully:', analysisResult);
    
    res.json({
      success: true,
      analysis: analysisResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Fake account analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze Twitter account',
      details: error.message,
      stack: error.stack
    });
  }
});

// Test login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    
    const { email, identifier, password } = req.body;
    const rawIdentifier = (identifier || email || '').toString().trim();

    if (!rawIdentifier || !password) {
      return res.status(400).json({ 
        error: 'Email/Username and password are required' 
      });
    }

    let user;
    if (rawIdentifier.includes('@')) {
      user = await User.findOne({ email: rawIdentifier.toLowerCase() });
    } else {
      user = await User.findOne({ username: rawIdentifier });
    }
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    user.lastLogin = new Date();
    await user.save();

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
    res.status(500).json({ 
      error: 'Internal server error during login',
      details: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Complete system test server is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
async function startServer() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`✅ Complete system test server running on port ${PORT}`);
      console.log(`📝 Test endpoints:`);
      console.log(`  - Health: http://localhost:${PORT}/api/health`);
      console.log(`  - Login: http://localhost:${PORT}/api/auth/login`);
      console.log(`  - Fake Account Analysis: http://localhost:${PORT}/api/admin/analyze-twitter-account`);
      console.log('');
      console.log('🔑 Test credentials:');
      console.log(`  Username: admin1 or Email: admin1@wemind.com`);
      console.log(`  Password: Admin1#Strong`);
      console.log('');
      console.log('🧪 Test the fake account analysis with:');
      console.log(`  POST /api/admin/analyze-twitter-account`);
      console.log(`  Body: {"username": "@siddaramaiah", "name": "Siddaramaiah", "description": "Believer in equity & social justice | Family man | Chief Minister of Karnataka"}`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
