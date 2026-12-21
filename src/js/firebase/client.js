// Firebase Client Initialization using Vite environment variables (no hardcoded secrets)
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const REQUIRED_KEYS = [
  ['VITE_FIREBASE_API_KEY', firebaseConfig.apiKey],
  ['VITE_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
  ['VITE_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
  ['VITE_FIREBASE_STORAGE_BUCKET', firebaseConfig.storageBucket],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', firebaseConfig.messagingSenderId],
  ['VITE_FIREBASE_APP_ID', firebaseConfig.appId],
];

export const APP_MODE =
  import.meta.env.VITE_APP_MODE === 'production' ? 'production' : 'demo';

export const isFirebaseConfigured = REQUIRED_KEYS.every(([, val]) => Boolean(val));

export function getFirebaseConfigStatus() {
  const missingKeys = REQUIRED_KEYS.filter(([, val]) => !val).map(([key]) => key);
  return {
    configured: missingKeys.length === 0,
    appMode: APP_MODE,
    projectId: firebaseConfig.projectId || null,
    missingKeys,
    message:
      missingKeys.length === 0
        ? `Connected to Firebase project (${firebaseConfig.projectId}) in ${APP_MODE} mode.`
        : `Firebase is not configured. Missing environment variables: ${missingKeys.join(', ')}.`,
  };
}

let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
