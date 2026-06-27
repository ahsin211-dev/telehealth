'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { UserRole } from '@telehealth/shared';
import { api, clearTokens, setTokens, type User } from './api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, unknown>) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ROLE_DASHBOARD: Record<string, string> = {
  [UserRole.PATIENT]: '/dashboard',
  [UserRole.PROVIDER]: '/provider/dashboard',
  [UserRole.ADMIN]: '/admin/dashboard',
  [UserRole.SUPPORT]: '/admin/support',
};

export function getDashboardForRole(role: string): string {
  return ROLE_DASHBOARD[role] || '/dashboard';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = useCallback(async () => {
    try {
      const me = await api.getMe();
      setUser(me);
      const token = localStorage.getItem('telehealth_access_token');
      if (token) {
        setTokens(
          { accessToken: token, refreshToken: localStorage.getItem('telehealth_refresh_token') || '' },
          me.role,
        );
      }
    } catch {
      setUser(null);
      clearTokens();
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await refreshUser();
      setIsLoading(false);
    };
    init();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api.login(email, password);
      setTokens(
        { accessToken: result.accessToken, refreshToken: result.refreshToken },
        result.user.role,
      );
      setUser(result.user);
      router.push(getDashboardForRole(result.user.role));
    },
    [router],
  );

  const register = useCallback(
    async (data: Record<string, unknown>) => {
      const result = await api.register(data);
      setTokens(
        { accessToken: result.accessToken, refreshToken: result.refreshToken },
        result.user.role,
      );
      setUser(result.user);
      router.push('/onboarding');
    },
    [router],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore logout errors
    } finally {
      clearTokens();
      setUser(null);
      router.push('/login');
    }
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role as UserRole)) {
      router.replace(getDashboardForRole(user.role));
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, router, pathname]);

  return { user, isLoading, isAuthenticated };
}
