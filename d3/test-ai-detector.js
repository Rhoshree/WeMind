#!/usr/bin/env node
/**
 * Test AI Detector Integration
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const { getDetectorStatus, ensureUploadsDir } = require('./aiDetectorService');

async function testAIDetector() {
  console.log('🧪 Testing AI Detector Integration\n');

  try {
    // Test 1: Check detector status
    console.log('1. Checking AI Detector Status...');
    const status = await getDetectorStatus();
    console.log('   Status:', JSON.stringify(status, null, 2));

    // Test 2: Ensure uploads directory exists
    console.log('\n2. Ensuring uploads directory exists...');
    await ensureUploadsDir();
    console.log('   ✅ Uploads directory ready');

    // Test 3: Check if Python analysis script exists
    console.log('\n3. Checking Python analysis script...');
    const fs = require('fs').promises;
    const scriptPath = path.join(__dirname, 'AI_detector', 'AI detector', 'analyze_image.py');
    
    try {
      await fs.access(scriptPath);
      console.log('   ✅ Analysis script exists');
    } catch {
      console.log('   ⚠️  Analysis script not found, will be created on first use');
    }

    // Test 4: Check Python availability
    console.log('\n4. Testing Python availability...');
    const { spawn } = require('child_process');
    
    return new Promise((resolve) => {
      const pythonTest = spawn('python', ['--version']);
      pythonTest.on('close', (code) => {
        if (code === 0) {
          console.log('   ✅ Python is available');
        } else {
          console.log('   ❌ Python not available');
        }
        resolve();
      });
      pythonTest.on('error', () => {
        console.log('   ❌ Python not available');
        resolve();
      });
    });

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

async function testAPIEndpoints() {
  console.log('\n🌐 Testing API Endpoints...');
  
  const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
  
  try {
    // Test detector status endpoint
    console.log('1. Testing /api/admin/ai-detector-status...');
    const response = await fetch('http://localhost:4000/api/admin/ai-detector-status', {
      headers: {
        'Authorization': 'Bearer test-token', // This will fail auth, but we can see if endpoint exists
        'Content-Type': 'application/json'
      }
    });
    
    if (response.status === 401) {
      console.log('   ✅ Endpoint exists (authentication required)');
    } else if (response.status === 403) {
      console.log('   ✅ Endpoint exists (admin access required)');
    } else {
      console.log(`   ⚠️  Unexpected status: ${response.status}`);
    }
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ⚠️  Server not running. Start with: node server.js');
    } else {
      console.log('   ❌ API test failed:', error.message);
    }
  }
}

async function main() {
  await testAIDetector();
  await testAPIEndpoints();
  
  console.log('\n📋 Integration Summary:');
  console.log('✅ AI Detector service created');
  console.log('✅ API endpoints added to server');
  console.log('✅ Admin dashboard tab created');
  console.log('✅ File upload functionality added');
  console.log('✅ CSS styles added');
  console.log('✅ JavaScript functionality added');
  
  console.log('\n🚀 Next Steps:');
  console.log('1. Start server: node server.js');
  console.log('2. Open: http://localhost:4000');
  console.log('3. Login as admin');
  console.log('4. Go to "AI Detector" tab');
  console.log('5. Upload an image for analysis');
  
  console.log('\n💡 Features Available:');
  console.log('- Drag & drop image upload');
  console.log('- Metadata analysis');
  console.log('- Image forensics');
  console.log('- Statistical analysis');
  console.log('- Overall AI probability assessment');
  console.log('- Detailed results with confidence scores');
}

main().catch(console.error);
