import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';

/**
 * ============================================================================
 * 🔴 TVK Firebase Firestore & Authentication Configuration
 * ============================================================================
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCyWAKOyWDrsGXfCf73gSlaGy7NEszJgdw",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "party-registration-4cbcd.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "party-registration-4cbcd",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "party-registration-4cbcd.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "481827091568",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:481827091568:web:776dc79098f7bbeded30b5"
};

/**
 * Validates if the user has replaced placeholder credentials with their real Firebase keys.
 */
export const isFirebaseConfigured = (): boolean => {
  const apiKey = firebaseConfig.apiKey;
  const projectId = firebaseConfig.projectId;
  const isPlaceholder = 
    !apiKey ||
    apiKey === "YOUR_FIREBASE_API_KEY" ||
    projectId === "YOUR_PROJECT_ID" ||
    apiKey.includes("YOUR_");

  return !isPlaceholder;
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error("Error initializing Firebase App:", error);
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentAuth = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.uid,
      email: currentAuth?.email,
      emailVerified: currentAuth?.emailVerified,
      isAnonymous: currentAuth?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

export { app, db, auth, firebaseConfig };

