const mongoose = require('mongoose');
require('dotenv').config();

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/wemind';
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });

  const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    role: String,
    createdAt: Date,
  }, { collection: 'users' });

  const User = mongoose.model('User', userSchema);

  const count = await User.countDocuments();
  const admins = await User.find({ role: 'admin' }).select('username email role createdAt');
  const users = await User.find({ role: { $ne: 'admin' } }).select('username email role createdAt');

  console.log('DB:', uri);
  console.log('Total users:', count);
  console.log('Admins:', admins);
  console.log('Non-admin users:', users.length);

  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });


