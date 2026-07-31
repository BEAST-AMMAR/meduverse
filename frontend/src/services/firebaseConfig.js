import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword as realSignInWithEmailAndPassword, 
  createUserWithEmailAndPassword as realCreateUserWithEmailAndPassword, 
  signOut as realSignOut, 
  onAuthStateChanged as realOnAuthStateChanged,
  GoogleAuthProvider as RealGoogleAuthProvider,
  signInWithPopup as realSignInWithPopup
} from "firebase/auth";

const hasFirebaseKeys = !!import.meta.env.VITE_FIREBASE_API_KEY;

export const isMockMode = !hasFirebaseKeys;

let authInstance;

if (!isMockMode) {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };

  const app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
} else {
  console.warn("MeduVerse: Firebase API keys not found in env. Running in Mock Offline Mode.");
  
  authInstance = {
    currentUser: null,
    _listeners: [],
    onAuthStateChanged(callback) {
      this._listeners.push(callback);
      const stored = localStorage.getItem("mock_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.getIdToken = async () => `mock-jwt-token:${parsed.email}`;
        this.currentUser = parsed;
      } else {
        this.currentUser = null;
      }
      setTimeout(() => callback(this.currentUser), 0);
      return () => {
        this._listeners = this._listeners.filter(l => l !== callback);
      };
    }
  };
}

export const auth = authInstance;

export const signInWithEmailAndPassword = async (auth, email, password) => {
  if (isMockMode) {
    const user = { uid: `mock-user-${email.replace('@', '-').replace('.', '-')}`, email };
    user.getIdToken = async () => `mock-jwt-token:${user.email}`;
    auth.currentUser = user;
    localStorage.setItem("mock_auth_user", JSON.stringify({ uid: user.uid, email: user.email }));
    auth._listeners.forEach(l => l(user));
    return { user };
  }
  return realSignInWithEmailAndPassword(auth, email, password);
};

export const createUserWithEmailAndPassword = async (auth, email, password) => {
  if (isMockMode) {
    const user = { uid: `mock-user-${email.replace('@', '-').replace('.', '-')}`, email };
    user.getIdToken = async () => `mock-jwt-token:${user.email}`;
    auth.currentUser = user;
    localStorage.setItem("mock_auth_user", JSON.stringify({ uid: user.uid, email: user.email }));
    auth._listeners.forEach(l => l(user));
    return { user };
  }
  return realCreateUserWithEmailAndPassword(auth, email, password);
};

export const signOut = async (auth) => {
  if (isMockMode) {
    auth.currentUser = null;
    localStorage.removeItem("mock_auth_user");
    auth._listeners.forEach(l => l(null));
    return;
  }
  return realSignOut(auth);
};

export const onAuthStateChanged = (auth, callback) => {
  if (isMockMode) {
    return auth.onAuthStateChanged(callback);
  }
  return realOnAuthStateChanged(auth, callback);
};

export class GoogleAuthProvider {
  constructor() {
    if (!isMockMode) {
      this.provider = new RealGoogleAuthProvider();
    }
  }
}

export const signInWithPopup = async (auth, provider) => {
  if (isMockMode) {
    const email = "google-student@meduverse.edu";
    const user = { uid: `mock-user-${email.replace('@', '-').replace('.', '-')}`, email, displayName: "Google Student" };
    user.getIdToken = async () => `mock-jwt-token:${user.email}`;
    auth.currentUser = user;
    localStorage.setItem("mock_auth_user", JSON.stringify({ uid: user.uid, email: user.email, displayName: user.displayName }));
    auth._listeners.forEach(l => l(user));
    return { user };
  }
  return realSignInWithPopup(auth, provider.provider);
};
