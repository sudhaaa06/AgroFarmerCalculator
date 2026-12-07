import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

const FIREBASE_CONFIG_STORAGE_KEY = 'fc_firebase_web_config_v1';

export function loadSavedFirebaseConfig(): FirebaseWebConfig | null {
  try {
    const raw = window.localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseWebConfig>;
    if (parsed.apiKey && parsed.projectId && parsed.appId) {
      return {
        apiKey: parsed.apiKey.trim(),
        authDomain:
          parsed.authDomain?.trim() || `${parsed.projectId.trim()}.firebaseapp.com`,
        projectId: parsed.projectId.trim(),
        storageBucket:
          parsed.storageBucket?.trim() || `${parsed.projectId.trim()}.appspot.com`,
        messagingSenderId: parsed.messagingSenderId?.trim() || '',
        appId: parsed.appId.trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFirebaseWebConfig(config: FirebaseWebConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        FIREBASE_CONFIG_STORAGE_KEY,
        JSON.stringify(config)
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getEnvFirebaseConfig(): FirebaseWebConfig | null {
  const env = import.meta.env;
  const apiKey = env.VITE_FIREBASE_API_KEY?.trim();
  const projectId = env.VITE_FIREBASE_PROJECT_ID?.trim();
  const appId = env.VITE_FIREBASE_APP_ID?.trim();

  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || `${projectId}.appspot.com`,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
    appId,
  };
}

export function getActiveFirebaseConfig(): FirebaseWebConfig | null {
  return loadSavedFirebaseConfig() ?? getEnvFirebaseConfig();
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  config: FirebaseWebConfig;
}

let cachedServices: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices | null {
  if (cachedServices) return cachedServices;

  const config = getActiveFirebaseConfig();
  if (!config) return null;

  try {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    const auth = getAuth(app);
    const db = getFirestore(app);
    cachedServices = { app, auth, db, config };
    return cachedServices;
  } catch {
    return null;
  }
}

export function isFirebaseConfigured(): boolean {
  return Boolean(getActiveFirebaseConfig());
}
