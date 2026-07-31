import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  auth
} from '../services/firebaseConfig';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync with backend to get extra details
  const syncWithBackend = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(prev => ({ ...prev, ...response }));
    } catch (error) {
      console.error("Failed to sync user with backend:", error);
    }
  };

  // Fetch full user profile including badges, xp, streak, and progress
  const fetchFullProfile = useCallback(async () => {
    try {
      const [profileRes, badgesRes, progressRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/achievements/badges').catch(() => []),
        api.get('/progress').catch(() => null)
      ]);
      setUser(prev => ({ 
        ...prev, 
        ...profileRes,
        badges: badgesRes,
        progress: progressRes
      }));
    } catch (error) {
      console.error("Failed to fetch full profile:", error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
        });
        await syncWithBackend();
        await fetchFullProfile();
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchFullProfile]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // Backend sync will happen via onAuthStateChanged
      return userCredential.user;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, []);

  const register = useCallback(async (data) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      // Force token refresh to make sure it's available
      await userCredential.user.getIdToken(true);
      
      // Sync initial profile data to backend
      const response = await api.post('/auth/sync', {
        email: data.email,
        fullName: data.fullName,
        university: data.university || 'Medical School',
        yearOfStudy: data.yearOfStudy || '1st Year',
        role: data.role || 'Medical Student'
      });
      
      setUser(prev => ({ ...prev, ...response.user }));
      await fetchFullProfile();
      setLoading(false);
      return userCredential.user;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [fetchFullProfile]);

  const loginWithGoogle = useCallback(async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      
      await userCredential.user.getIdToken(true);
      
      const response = await api.post('/auth/sync', {
        email: userCredential.user.email,
        fullName: userCredential.user.displayName || 'Google User',
        university: 'Medical School',
        yearOfStudy: '1st Year',
        role: 'Medical Student'
      });
      
      setUser(prev => ({ ...prev, ...response.user }));
      await fetchFullProfile();
      setLoading(false);
      return userCredential.user;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [fetchFullProfile]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await fetchFullProfile();
  }, [fetchFullProfile]);

  const value = useMemo(() => ({ 
    user, 
    login, 
    loginWithGoogle,
    register, 
    logout, 
    loading, 
    isAuthenticated: !!user,
    refreshProfile
  }), [user, login, loginWithGoogle, register, logout, loading, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
