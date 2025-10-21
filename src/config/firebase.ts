import { initializeApp, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';
import * as admin from 'firebase-admin';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
  'FIREBASE_DATABASE_URL'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.warn(`Warning: Missing environment variables: ${missingVars.join(', ')}`);
  console.warn('Using fallback values. Please create a .env file with proper configuration.');
}

// Firebase web client configuration
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyBYVINvsTLwp9YpezdASZFewUPX2D2vPOM",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "ems-control-cf27d.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "ems-control-cf27d",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "ems-control-cf27d.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "744628692870",
  appId: process.env.FIREBASE_APP_ID || "1:744628692870:web:624a2214eb78e15373ee07",
  databaseURL: process.env.FIREBASE_DATABASE_URL || "https://ems-control-cf27d-default-rtdb.europe-west1.firebasedatabase.app",
};

// Initialize Firebase web client
let app: FirebaseApp;
let db: Database;
try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  console.log('✅ Firebase web client initialized successfully');
  console.log('Database instance:', db ? 'created' : 'failed');
} catch (error) {
  console.error('❌ Failed to initialize Firebase web client:', error);
  console.error('Error details:', error);
  throw error;
}

// Initialize Firebase Admin SDK
let adminDb: admin.database.Database;
try {
  // Check if Firebase Admin is already initialized
  if (admin.apps.length === 0) {
    const adminConfig: any = {
      databaseURL: firebaseConfig.databaseURL,
    };

    // Use service account if available (for production)
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH) {
      const serviceAccountPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH);
      const serviceAccount = require(serviceAccountPath);
      adminConfig.credential = admin.credential.cert(serviceAccount);
      console.log('🔐 Using Firebase service account for authentication');
    } else {
      console.log('⚠️  No service account provided. Using public database access (development mode)');
      console.log('⚠️  For production, set FIREBASE_SERVICE_ACCOUNT_KEY_PATH in your .env file');
    }

    admin.initializeApp(adminConfig);
  }
  
  adminDb = admin.database();
  console.log('✅ Firebase Admin SDK initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  throw error;
}

console.log('🚀 Firebase initialized with database URL:', firebaseConfig.databaseURL);
console.log('📊 Project ID:', firebaseConfig.projectId);
console.log('🔗 Database instance available:', db ? 'YES' : 'NO');
console.log('🔗 Admin database instance available:', adminDb ? 'YES' : 'NO');

export { db as database, adminDb, firebaseConfig };
export default { database: db, adminDb, firebaseConfig };
