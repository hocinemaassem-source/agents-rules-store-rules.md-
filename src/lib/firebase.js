import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const REQUIRED_ENV_MAP = {
  apiKey: { key: 'VITE_FIREBASE_API_KEY', value: import.meta.env.VITE_FIREBASE_API_KEY },
  authDomain: { key: 'VITE_FIREBASE_AUTH_DOMAIN', value: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN },
  projectId: { key: 'VITE_FIREBASE_PROJECT_ID', value: import.meta.env.VITE_FIREBASE_PROJECT_ID },
  storageBucket: {
    key: 'VITE_FIREBASE_STORAGE_BUCKET',
    value: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
  },
  messagingSenderId: {
    key: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
    value: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID
  },
  appId: { key: 'VITE_FIREBASE_APP_ID', value: import.meta.env.VITE_FIREBASE_APP_ID }
};

function isValidEnvValue(raw) {
  const val = String(raw || '').trim();
  if (!val) return false;
  const lower = val.toLowerCase();
  if (
    lower.includes('your_') ||
    lower.includes('placeholder') ||
    lower.includes('replace_me') ||
    lower === 'undefined' ||
    lower === 'null'
  ) {
    return false;
  }
  return true;
}

export const missingFirebaseEnvVars = Object.values(REQUIRED_ENV_MAP)
  .filter((entry) => !isValidEnvValue(entry.value))
  .map((entry) => entry.key);

const hasAllRequiredConfig = missingFirebaseEnvVars.length === 0;

let app = null;
let db = null;
let auth = null;
let isFirebaseConfigured = false;

if (hasAllRequiredConfig) {
  try {
    const firebaseConfig = {
      apiKey: REQUIRED_ENV_MAP.apiKey.value.trim(),
      authDomain: REQUIRED_ENV_MAP.authDomain.value.trim(),
      projectId: REQUIRED_ENV_MAP.projectId.value.trim(),
      storageBucket: REQUIRED_ENV_MAP.storageBucket.value.trim(),
      messagingSenderId: REQUIRED_ENV_MAP.messagingSenderId.value.trim(),
      appId: REQUIRED_ENV_MAP.appId.value.trim()
    };

    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    isFirebaseConfigured = true;
  } catch {
    app = null;
    db = null;
    auth = null;
    isFirebaseConfigured = false;
  }
}

export { app, db, auth, isFirebaseConfigured };
