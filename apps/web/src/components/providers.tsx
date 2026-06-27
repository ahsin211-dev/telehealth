'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';

function syncAuthCookies(user: { role: string } | null, accessToken: string | null) {
  if (typeof document === 'undefined') return;

  const maxAge = 60 * 60 * 24 * 7;
  const cookieBase = `path=/; max-age=${maxAge}; SameSite=Lax`;

  if (accessToken && user) {
    document.cookie = `accessToken=${accessToken}; ${cookieBase}`;
    document.cookie = `userRole=${user.role}; ${cookieBase}`;
  } else {
    document.cookie = 'accessToken=; path=/; max-age=0';
    document.cookie = 'userRole=; path=/; max-age=0';
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  useEffect(() => {
    api.loadTokensFromStorage();
    syncAuthCookies(user, api.getAccessToken());
  }, [user]);

  return <>{children}</>;
}
