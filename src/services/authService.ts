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
}

/**
 * Logs in admin strictly using Firebase Authentication
 */
export async function loginAdmin(email: string, password: string): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
  const cleanEmail = email.trim();
  
  if (!cleanEmail || !password) {
    return { success: false, error: 'Please provide both email and password.' };
  }

  if (!isFirebaseConfigured() || !auth) {
    return { 
      success: false, 
      error: 'Firebase Authentication is not configured or unavailable. Please check your Firebase configuration.' 
    };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return {
      success: true,
      user: {
        uid: userCredential.user.uid,
        email: userCredential.user.email
      }
    };
  } catch (err: any) {
    console.error('Firebase Auth Login Error:', err);
    let errorMsg = 'Unable to log in. Please verify your admin credentials.';
    
    if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
      errorMsg = 'Invalid email or password. Please check your credentials and try again.';
    } else if (err?.code === 'auth/invalid-email') {
      errorMsg = 'Please enter a valid email address format.';
    } else if (err?.code === 'auth/user-disabled') {
      errorMsg = 'This admin user account has been disabled. Please contact support.';
    } else if (err?.code === 'auth/too-many-requests') {
      errorMsg = 'Access temporarily locked due to multiple failed attempts. Please try again later.';
    } else if (err?.code === 'auth/operation-not-allowed') {
      errorMsg = 'Email/Password sign-in is not enabled in Firebase Console. Please enable it under Authentication → Sign-in method.';
    } else if (err?.code === 'auth/network-request-failed') {
      errorMsg = 'Network error. Please check your internet connection and try again.';
    } else if (err?.message) {
      errorMsg = err.message;
    }
    
    return { success: false, error: errorMsg };
  }
}

/**
 * Logs out the admin user from Firebase Authentication
 */
export async function logoutAdmin(): Promise<void> {
  try {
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
          email: firebaseUser.email
        });
      } else {
        callback(null);
      }
    });
    return unsubscribe;
  }

  callback(null);
  return () => {};
}

/**
 * Gets currently logged in admin user from Firebase Auth
 */
export function getCurrentAdmin(): AdminUser | null {
  if (auth?.currentUser) {
    return {
      uid: auth.currentUser.uid,
      email: auth.currentUser.email
    };
  }
  return null;
}
