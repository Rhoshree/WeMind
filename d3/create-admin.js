// Script to create an admin user
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, 'config.env') });

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/truthguard';

// User Schema (same as in server.js)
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

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB successfully');
    
    // Get admin details from command line arguments or use defaults
    const args = process.argv.slice(2);
    const username = args[0] || 'admin';
    const email = args[1] || 'admin@wemind.com';
    const password = args[2] || 'admin123';
    
    console.log(`\n📝 Creating admin user with:`);
    console.log(`   Username: ${username}`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    
    if (existingUser) {
      console.log('❌ User with this email or username already exists!');
      console.log(`   Existing user: ${existingUser.email} (${existingUser.role})`);
      return;
    }
    
    // Create admin user via API (preferred) or directly in DB
    // Preferred: use API with setup key so server validations apply
    const fetch = (await import('node-fetch')).default;
    const apiUrl = `http://localhost:${process.env.PORT || 4000}/api/admin/create-admin`;
    const setupKey = process.env.ADMIN_SETUP_KEY || '';

    if (!setupKey) {
      console.log('\n⚠️ ADMIN_SETUP_KEY is not set in config.env. Falling back to direct DB write.');
      const admin = new User({ username, email, password, role: 'admin' });
      await admin.save();
      console.log('\n✅ Admin user created directly in DB.');
      console.log(`   Username: ${admin.username}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Created: ${admin.createdAt}`);
      console.log('\n🎉 You can now login with these credentials!');
    } else {
      console.log('\n🔐 Creating admin via secured API...');
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, setupKey })
      });
      const data = await resp.json();
      if (!resp.ok) {
        console.error('❌ Failed to create admin via API:', data.error || data);
      } else {
        console.log('\n✅ Admin user created successfully via API!');
        console.log(data.user);
        console.log('\n🎉 You can now login with these credentials!');
      }
    }
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the function
createAdmin();
