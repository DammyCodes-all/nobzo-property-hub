import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import {
  ApiError,
  getMe,
  login as apiLogin,
  register as apiRegister,
  setAccessToken,
  type AuthResponse,
  type LoginInput,
  type RegisterInput,
  type User,
} from '@/lib/api';

// The token is stored with SecureStore on phones (iOS Keychain / Android
// Keystore). Browsers have no secure enclave, so the web build falls back to
// localStorage — demo only, never for a production web deployment.
const TOKEN_KEY = 'nobzo.accessToken';
const USER_KEY = 'nobzo.user';

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function storageRemove(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  /** True only on first launch while a saved session is being restored. */
  isRestoring: boolean;
  signIn: (input: LoginInput) => Promise<User>;
  signUp: (input: RegisterInput) => Promise<User>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isStoredUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<User>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.email === 'string' &&
    (candidate.role === 'USER' || candidate.role === 'ADMIN')
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const [token, storedUser] = await Promise.all([
          storageGet(TOKEN_KEY),
          storageGet(USER_KEY),
        ]);
        if (cancelled) {
          return;
        }
        if (token) {
          setAccessToken(token);
        }
        if (storedUser) {
          try {
            const parsed: unknown = JSON.parse(storedUser);
            if (isStoredUser(parsed)) {
              setUser(parsed);
            }
          } catch {
            // Corrupt saved user — ignore it and restore as signed out.
          }
        }
        setIsRestoring(false);

        // Refresh from the server: catches role/email changes and expired
        // tokens (401 clears the session; a network error keeps the saved one).
        if (token) {
          try {
            const fresh = await getMe();
            if (!cancelled) {
              setUser(fresh);
              void storageSet(USER_KEY, JSON.stringify(fresh));
            }
          } catch (error) {
            if (!cancelled && error instanceof ApiError && error.statusCode === 401) {
              setAccessToken(null);
              setUser(null);
              void storageRemove(TOKEN_KEY);
              void storageRemove(USER_KEY);
            }
          }
        }
      } catch {
        if (!cancelled) {
          setIsRestoring(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const applySession = useCallback(async (auth: AuthResponse): Promise<User> => {
    setAccessToken(auth.accessToken);
    setUser(auth.user);
    await Promise.all([
      storageSet(TOKEN_KEY, auth.accessToken),
      storageSet(USER_KEY, JSON.stringify(auth.user)),
    ]);
    return auth.user;
  }, []);

  const signIn = useCallback(
    async (input: LoginInput): Promise<User> => applySession(await apiLogin(input)),
    [applySession],
  );

  const signUp = useCallback(
    async (input: RegisterInput): Promise<User> => applySession(await apiRegister(input)),
    [applySession],
  );

  const signOut = useCallback(async (): Promise<void> => {
    setAccessToken(null);
    setUser(null);
    await Promise.all([storageRemove(TOKEN_KEY), storageRemove(USER_KEY)]);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === 'ADMIN',
      isRestoring,
      signIn,
      signUp,
      signOut,
    }),
    [user, isRestoring, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return context;
}
