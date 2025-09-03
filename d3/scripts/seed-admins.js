const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', 'config.env') });

(async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wemind';
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });

    const userSchema = new mongoose.Schema({
      username: { type: String, required: true, unique: true, trim: true },
      email: { type: String, required: true, unique: true, trim: true, lowercase: true },
      password: { type: String, required: true },
      role: { type: String, enum: ['user', 'admin'], default: 'user' },
      createdAt: { type: Date, default: Date.now },
    });

    userSchema.pre('save', async function (next) {
      if (!this.isModified('password')) return next();
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    });

    const User = mongoose.model('User', userSchema);

    const adminsPath = path.join(process.cwd(), 'admins.json');
    if (!fs.existsSync(adminsPath)) {
      console.error('admins.json not found at project root. Create it and try again.');
      process.exit(1);
    }

    const admins = JSON.parse(fs.readFileSync(adminsPath, 'utf8'));
    if (!Array.isArray(admins) || admins.length === 0) {
      console.error('admins.json must be a non-empty array');
      process.exit(1);
    }

    for (const admin of admins) {
      const { username, email, password } = admin;
      if (!username || !email || !password) {
        console.warn(`Skipping invalid admin entry: ${JSON.stringify(admin)}`);
        continue;
      }

      const exists = await User.findOne({ $or: [{ email }, { username }] });
      if (exists) {
        console.log(`Skipping existing admin: ${email}`);
        continue;
      }

      const doc = new User({ username, email, password, role: 'admin' });
      await doc.save();
      console.log(`Created admin: ${email}`);
    }

    console.log('Done seeding admins.');
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();


