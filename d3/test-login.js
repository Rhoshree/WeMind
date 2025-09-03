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

// Test login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('Login request received:', { 
      body: req.body, 
      headers: req.headers,
      timestamp: new Date().toISOString()
    });

    const { email, identifier, password } = req.body;
    const rawIdentifier = (identifier || email || '').toString().trim();

    // Validation
    if (!rawIdentifier || !password) {
      console.log('Validation failed: missing identifier or password');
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
      console.log('User not found');
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    console.log('User found:', { id: user._id, username: user.username, email: user.email, role: user.role });

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password validation result:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Invalid password');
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
    message: 'Test server is running',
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
      console.log(`✅ Test server running on port ${PORT}`);
      console.log(`📝 Test login endpoint: http://localhost:${PORT}/api/auth/login`);
      console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
      console.log('');
      console.log('To test login, send a POST request to /api/auth/login with:');
      console.log('{ "identifier": "your_email_or_username", "password": "your_password" }');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
