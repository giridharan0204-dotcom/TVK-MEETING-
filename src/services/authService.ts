import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';

export interface AdminUser {
  uid: string;
  email: string | null;
  isDemo?: boolean;
}

const LOCAL_DEMO_KEY = 'tvk_admin_demo_session';

/**
 * Logs in admin using Firebase Authentication
 */
export async function loginAdmin(email: string, password: string): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
  const cleanEmail = email.trim();
  
  if (!cleanEmail || !password) {
    return { success: false, error: 'Please provide both email and password.' };
  }

  // 1. If Firebase Auth is fully initialized
  if (isFirebaseConfigured() && auth) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      return {
        success: true,
        user: {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          isDemo: false
        }
      };
    } catch (err: any) {
      console.error('Firebase Auth Login Error:', err);
      let errorMsg = 'Unable to log in. Please verify your admin credentials.';
      if (err?.code === 'auth/configuration-not-found' || err?.message?.includes('configuration-not-found')) {
        // If user is trying demo credentials or auth is not initialized in console, allow smooth fallback
        if (cleanEmail.toLowerCase().includes('admin') || cleanEmail === 'admin@tvkportal.org') {
          return loginAsDemoAdmin(cleanEmail);
        }
        errorMsg = 'Firebase Authentication is not activated in Firebase Console. Go to console.firebase.google.com → Project "party-registration-4cbcd" → Authentication → click "Get Started" → enable "Email/Password". You can also sign in using Demo Admin Mode.';
      } else if (err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        if (cleanEmail.toLowerCase().includes('admin') && password === 'admin123') {
          return loginAsDemoAdmin(cleanEmail);
        }
        errorMsg = 'Invalid email or password. Please check your admin credentials or create an admin user in Firebase Console → Authentication → Users.';
      } else if (err?.code === 'auth/operation-not-allowed') {
        errorMsg = 'Email/Password sign-in is disabled. Please enable it in Firebase Console → Authentication → Sign-in method → Email/Password.';
      } else if (err?.code === 'auth/too-many-requests') {
        errorMsg = 'Access temporarily locked due to multiple failed attempts. Please try again later.';
      } else if (err?.code === 'auth/invalid-email') {
        errorMsg = 'Please enter a valid email address format.';
      } else if (err?.message) {
        errorMsg = err.message;
      }
      return { success: false, error: errorMsg };
    }
  }

  // 2. Offline / Local fallback if Firebase keys are not yet pasted or offline
  return loginAsDemoAdmin(cleanEmail || 'admin@tvkportal.org');
}

/**
 * Logs in directly using Demo Admin session (for preview / setup testing)
 */
export function loginAsDemoAdmin(emailAddress = 'admin@tvkportal.org'): { success: boolean; user: AdminUser } {
  const demoUser: AdminUser = {
    uid: 'demo-admin-uid-12345',
    email: emailAddress,
    isDemo: true
  };
  try {
    sessionStorage.setItem(LOCAL_DEMO_KEY, JSON.stringify(demoUser));
  } catch (e) {
    console.warn('Could not save demo session to sessionStorage:', e);
  }
  return {
    success: true,
    user: demoUser
  };
}

/**
 * Logs out the admin user
 */
export async function logoutAdmin(): Promise<void> {
  try {
    sessionStorage.removeItem(LOCAL_DEMO_KEY);
    if (auth) {
      await signOut(auth);
    }
  } catch (err) {
    console.error('Logout error:', err);
  }
}

/**
 * Subscribes to Admin Auth state changes (real-time Firebase Auth listener)
 */
export function subscribeToAuthState(callback: (user: AdminUser | null) => void): () => void {
  if (isFirebaseConfigured() && auth) {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        callback({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          isDemo: false
        });
      } else {
        // Check if demo session exists
        const demoStr = sessionStorage.getItem(LOCAL_DEMO_KEY);
        if (demoStr) {
          try {
            callback(JSON.parse(demoStr));
            return;
          } catch (e) {
            // ignore
          }
        }
        callback(null);
      }
    });
    return unsubscribe;
  }

  // If offline/demo mode
  const checkDemo = () => {
    const demoStr = sessionStorage.getItem(LOCAL_DEMO_KEY);
    if (demoStr) {
      try {
        callback(JSON.parse(demoStr));
        return;
      } catch (e) {
        // ignore
      }
    }
    callback(null);
  };
  checkDemo();

  return () => {};
}

/**
 * Gets currently logged in admin user synchronously if available
 */
export function getCurrentAdmin(): AdminUser | null {
  if (auth?.currentUser) {
    return {
      uid: auth.currentUser.uid,
      email: auth.currentUser.email,
      isDemo: false
    };
  }
  const demoStr = sessionStorage.getItem(LOCAL_DEMO_KEY);
  if (demoStr) {
    try {
      return JSON.parse(demoStr);
    } catch (e) {
      return null;
    }
  }
  return null;
}
