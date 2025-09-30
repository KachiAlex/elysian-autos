#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔥 Firebase Configuration Setup');
console.log('================================');
console.log('');
console.log('Please follow these steps:');
console.log('1. Go to https://console.firebase.google.com/');
console.log('2. Select your project: elysian-autos');
console.log('3. Go to Project Settings (gear icon)');
console.log('4. Scroll down to "Your apps" section');
console.log('5. Click the Web app icon (</>) if you haven\'t created one yet');
console.log('6. Copy the configuration values');
console.log('');

const questions = [
  { key: 'REACT_APP_FIREBASE_API_KEY', prompt: 'Enter your Firebase API Key: ' },
  { key: 'REACT_APP_FIREBASE_AUTH_DOMAIN', prompt: 'Enter your Auth Domain (e.g., elysian-autos.firebaseapp.com): ' },
  { key: 'REACT_APP_FIREBASE_PROJECT_ID', prompt: 'Enter your Project ID (e.g., elysian-autos): ' },
  { key: 'REACT_APP_FIREBASE_STORAGE_BUCKET', prompt: 'Enter your Storage Bucket (e.g., elysian-autos.appspot.com): ' },
  { key: 'REACT_APP_FIREBASE_MESSAGING_SENDER_ID', prompt: 'Enter your Messaging Sender ID: ' },
  { key: 'REACT_APP_FIREBASE_APP_ID', prompt: 'Enter your App ID: ' },
  { key: 'REACT_APP_FIREBASE_MEASUREMENT_ID', prompt: 'Enter your Measurement ID (optional): ' }
];

const config = {};

function askQuestion(index) {
  if (index >= questions.length) {
    createEnvFile();
    return;
  }

  const question = questions[index];
  rl.question(question.prompt, (answer) => {
    config[question.key] = answer.trim();
    askQuestion(index + 1);
  });
}

function createEnvFile() {
  const envContent = Object.entries(config)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const envPath = path.join(__dirname, 'client', '.env');
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('');
    console.log('✅ Environment file created successfully!');
    console.log(`📁 Location: ${envPath}`);
    console.log('');
    console.log('Next steps:');
    console.log('1. Make sure Firestore is enabled in your Firebase Console');
    console.log('2. Run: npm run seed-database (to add sample car data)');
    console.log('3. Restart your React development server');
    console.log('');
  } catch (error) {
    console.error('❌ Error creating environment file:', error.message);
  }
  
  rl.close();
}

console.log('Let\'s configure your Firebase environment variables:');
console.log('');
askQuestion(0);
