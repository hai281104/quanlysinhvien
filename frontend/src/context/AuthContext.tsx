import {
  createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { api, setCsrfToken, setUnauthorizedHandler } from '../lib/api';
import type { AuthSession } from '../types/api';

interface AuthContextValue {
  user: AuthSession | null;
  loading: boolean;
  refreshSession: () => Promise<AuthSession | null>;
  login: (username: string, password: string) => Promise<AuthSession>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthSession>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((session: AuthSession | null) => {
    setCsrfToken(session?.csrf_token ?? null);
    setUser(session);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const session = await api.auth.me();
      applySession(session);
      return session;
    } catch {
      applySession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      applySession(null);
    });
    void refreshSession();
    return () => setUnauthorizedHandler(null);
  }, [applySession, refreshSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      const session = await api.auth.login(username, password);
      applySession(session);
      return session;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      applySession(null);
    }
  }, [applySession]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const session = await api.auth.changePassword(currentPassword, newPassword);
      applySession(session);
      return session;
    },
    [applySession],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, refreshSession, login, logout, changePassword }),
    [user, loading, refreshSession, login, logout, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải được dùng bên trong AuthProvider');
  return ctx;
}
