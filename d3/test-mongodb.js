const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/truthguard';

console.log('Testing MongoDB connection...');
console.log('MongoDB URI:', MONGODB_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
console.log('PORT:', process.env.PORT || 4000);
console.log('');

// Test MongoDB connection
async function testMongoDB() {
  try {
    console.log('Attempting to connect to MongoDB...');
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    });
    
    console.log('✅ MongoDB connected successfully!');
    
    // Test if we can access the database
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Available collections:', collections.map(c => c.name));
    
    // Test User model
    const User = mongoose.model('User', new mongoose.Schema({
      username: String,
      email: String,
      password: String,
      role: String,
      createdAt: Date,
      lastLogin: Date
    }));
    
    const userCount = await User.countDocuments();
    console.log('Number of users in database:', userCount);
    
    await mongoose.disconnect();
    console.log('✅ MongoDB test completed successfully!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    if (error.name === 'MongoNetworkError') {
      console.log('');
      console.log('🔧 Troubleshooting tips:');
      console.log('1. Make sure MongoDB is installed and running');
      console.log('2. Start MongoDB with: mongod');
      console.log('3. Or use MongoDB Atlas (cloud) and update MONGODB_URI in config.env');
      console.log('4. Check if port 27017 is available');
    }
    
    process.exit(1);
  }
}

testMongoDB();
