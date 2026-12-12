import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { signInWithGoogle, signOutUser } from '../services/authService';
import { auth } from '../services/firebase';
import { checkIsMediator } from '../services/mediatorService';
import { getPrivateContact, getUserProfile } from '../services/profileService';
import type { MediatorRecord, UserProfile } from '../types/models';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  whatsappNumber: string;
  mediatorRecord: MediatorRecord | null;
  isMediator: boolean;
  profileLoading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [mediatorRecord, setMediatorRecord] = useState<MediatorRecord | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserData = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setProfile(null);
      setWhatsappNumber('');
      setMediatorRecord(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    try {
      const [userProfile, privateContact, mediatorDoc] = await Promise.all([
        getUserProfile(currentUser.uid),
        getPrivateContact(currentUser.uid),
        checkIsMediator(currentUser.uid),
      ]);
      setProfile(userProfile);
      setWhatsappNumber(privateContact?.whatsappNumber ?? '');
      setMediatorRecord(mediatorDoc);
    } catch (err) {
      console.error('Failed to load signed-in user profile:', err);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setProfileLoading(true);
      }
      void loadUserData(nextUser);
    });
    return unsubscribe;
  }, [loadUserData]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadUserData(auth.currentUser);
  }, [loadUserData]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        whatsappNumber,
        mediatorRecord,
        isMediator: Boolean(mediatorRecord),
        profileLoading,
        authError,
        signIn,
        signOut,
        refreshProfile,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
