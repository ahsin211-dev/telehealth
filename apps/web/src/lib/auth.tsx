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
import { UserRole } from '@telehealth/shared';
import { api, type AuthResponse, type AuthUser } from './api';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (payload: Record<string, unknown>) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_STORAGE_KEY = 'authUser';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.loadTokensFromStorage();
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
      try {
        setUserState(JSON.parse(stored) as AuthUser);
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const setUser = useCallback((next: AuthUser | null) => {
    setUserState(next);
    if (next) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await api.login(email, password);
      setUser(data.user);
      return data;
    },
    [setUser],
  );

  const register = useCallback(
    async (payload: Record<string, unknown>) => {
      const data = await api.register(payload);
      setUser(data.user);
      return data;
    },
    [setUser],
  );

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, [setUser]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      setUser,
    }),
    [user, isLoading, login, register, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useRequireRole(roles: UserRole[]) {
  const { user, isLoading } = useAuth();
  const allowed = user ? roles.includes(user.role as UserRole) : false;
  return { user, isLoading, allowed };
}

export function getPortalPath(role: string): string {
  switch (role) {
    case UserRole.PATIENT:
      return '/patient/dashboard';
    case UserRole.PROVIDER:
      return '/provider/dashboard';
    case UserRole.ADMIN:
    case UserRole.SUPPORT:
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function getLoginPath(role: string): string {
  switch (role) {
    case UserRole.PATIENT:
      return '/patient/login';
    case UserRole.PROVIDER:
      return '/provider/login';
    case UserRole.ADMIN:
    case UserRole.SUPPORT:
      return '/admin/login';
    default:
      return '/patient/login';
  }
}
