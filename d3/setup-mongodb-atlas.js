const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔧 MongoDB Atlas Connection Setup');
console.log('=====================================');
console.log('');

console.log('To get your MongoDB Atlas connection string:');
console.log('1. Go to https://cloud.mongodb.com');
console.log('2. Sign in to your account');
console.log('3. Click on your cluster');
console.log('4. Click "Connect"');
console.log('5. Choose "Connect your application"');
console.log('6. Copy the connection string');
console.log('');

console.log('⚠️  IMPORTANT: Replace <password> with your actual database password');
console.log('⚠️  IMPORTANT: Replace <dbname> with "truthguard"');
console.log('');

console.log('Example connection string format:');
console.log('mongodb+srv://username:your_actual_password@cluster.mongodb.net/truthguard?retryWrites=true&w=majority');
console.log('');

rl.question('Enter your MongoDB Atlas connection string: ', (connectionString) => {
  if (!connectionString || connectionString.trim() === '') {
    console.log('❌ No connection string provided. Please run this script again.');
    rl.close();
    return;
  }

  // Read the current config.env file
  const configPath = path.join(__dirname, 'config.env');
  let configContent = fs.readFileSync(configPath, 'utf8');

  // Replace the MONGODB_URI line
  const newMongoUriLine = `MONGODB_URI=${connectionString.trim()}`;
  
  // Use regex to replace the existing MONGODB_URI line
  configContent = configContent.replace(/MONGODB_URI=.*/g, newMongoUriLine);

  // Write the updated config back
  fs.writeFileSync(configPath, configContent);

  console.log('');
  console.log('✅ MongoDB Atlas connection string updated!');
  console.log('');
  console.log('Next steps:');
  console.log('1. Test the connection: node test-mongodb.js');
  console.log('2. Seed admin users: node seed-admin-users.js');
  console.log('3. Start the server: npm start');
  console.log('');

  rl.close();
});
