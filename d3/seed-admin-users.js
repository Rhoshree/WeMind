const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/truthguard';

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

const User = mongoose.model('User', userSchema);

async function seedAdminUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');

    // Read admin users from JSON file
    const adminsPath = path.join(__dirname, 'admins.json');
    if (!fs.existsSync(adminsPath)) {
      console.error('❌ admins.json file not found');
      process.exit(1);
    }

    const adminUsers = JSON.parse(fs.readFileSync(adminsPath, 'utf8'));
    console.log(`Found ${adminUsers.length} admin users to seed`);

    let createdCount = 0;
    let updatedCount = 0;

    for (const adminData of adminUsers) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({
          $or: [
            { email: adminData.email.toLowerCase() },
            { username: adminData.username }
          ]
        });

        if (existingUser) {
          console.log(`⚠️  User already exists: ${adminData.username} (${adminData.email})`);
          updatedCount++;
        } else {
          // Create new admin user
          const adminUser = new User({
            username: adminData.username,
            email: adminData.email.toLowerCase(),
            password: adminData.password,
            role: 'admin'
          });

          await adminUser.save();
          console.log(`✅ Created admin user: ${adminData.username} (${adminData.email})`);
          createdCount++;
        }
      } catch (error) {
        console.error(`❌ Error creating user ${adminData.username}:`, error.message);
      }
    }

    console.log('');
    console.log('📊 Seeding Summary:');
    console.log(`✅ Created: ${createdCount} users`);
    console.log(`⚠️  Already existed: ${updatedCount} users`);
    console.log(`📝 Total processed: ${adminUsers.length} users`);

    // List all admin users in database
    const allAdmins = await User.find({ role: 'admin' }).select('-password');
    console.log('');
    console.log('👥 All admin users in database:');
    allAdmins.forEach(admin => {
      console.log(`  - ${admin.username} (${admin.email}) - Created: ${admin.createdAt.toLocaleDateString()}`);
    });

    await mongoose.disconnect();
    console.log('');
    console.log('✅ Seeding completed successfully!');
    console.log('');
    console.log('🔑 You can now login with these credentials:');
    adminUsers.forEach(admin => {
      console.log(`  Username: ${admin.username} or Email: ${admin.email}`);
      console.log(`  Password: ${admin.password}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

seedAdminUsers();
