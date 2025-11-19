
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// --- FIREBASE CONFIGURATION ---
// Replace these values with your specific Firebase project configuration.
// You can find these in the Firebase Console -> Project Settings.
// Using environment variables is recommended for security in production.
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "your-project.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "your-project-id",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "your-project.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

// Initialize Firebase
// This ensures we only initialize it once to avoid hot-reload errors
let app;
try {
  app = initializeApp(firebaseConfig);
  console.log("🔥 Firebase Initialized");
} catch (error: any) {
  // If app is already initialized (common in dev), ignore error
  if (!/already exists/.test(error.message)) {
    console.error('Firebase initialization error', error);
  }
}

export const db = getFirestore(app);
