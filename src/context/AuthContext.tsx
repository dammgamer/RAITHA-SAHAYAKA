import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface UserProfile {
  id: string; // Firebase UID
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'farmer' | 'buyer' | 'fpo_member';
  districtId: string;
  talukVillage: string;
  fruitsId?: string;
  photoURL?: string;
  createdAt: string;
}

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  isLoggedIn: boolean;
  getIdToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<void>;
  login: (profile: Omit<UserProfile, 'id' | 'uid' | 'createdAt'>) => void;
  logout: () => Promise<void>;
  updateProfile: (updated: Partial<UserProfile>) => void;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'raitha_user_profile_v2';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        const profile: UserProfile = {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: fbUser.displayName || 'Farmer / ರೈತರು',
          email: fbUser.email || '',
          phone: fbUser.phoneNumber || '',
          role: 'farmer',
          districtId: 'kolar',
          talukVillage: 'Kolar Rural',
          photoURL: fbUser.photoURL || undefined,
          createdAt: new Date().toISOString(),
        };
        setUser(profile);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        } catch {
          // ignore
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const getIdToken = async (): Promise<string | null> => {
    if (auth.currentUser) {
      return await auth.currentUser.getIdToken();
    }
    return null;
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      setIsLoginModalOpen(false);
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      throw err;
    }
  };

  const login = (data: Omit<UserProfile, 'id' | 'uid' | 'createdAt'>) => {
    const newProfile: UserProfile = {
      ...data,
      id: `usr-${Date.now()}`,
      uid: `usr-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setUser(newProfile);
    setIsLoginModalOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
    } catch {
      // ignore
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setUser(null);
    setFirebaseUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const next = { ...user, ...updated };
    setUser(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoggedIn: !!user,
        getIdToken,
        signInWithGoogle,
        login,
        logout,
        updateProfile,
        isLoginModalOpen,
        openLoginModal: () => setIsLoginModalOpen(true),
        closeLoginModal: () => setIsLoginModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
