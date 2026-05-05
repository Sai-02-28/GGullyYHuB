'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

export type UserRole = 'ADMIN' | 'MANUFACTURER' | 'BUYER' | 'LOGISTICS';

interface User { id: string; email: string; name: string; role: UserRole; }
interface Ctx {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (e: string, p: string) => Promise<User>;
  logout: () => void;
}

const AuthCtx = createContext<Ctx>({ user: null, isLoading: true, isAuthenticated: false, login: async () => ({} as User), logout: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get('gh_token') || (typeof window !== 'undefined' ? localStorage.getItem('gh_token') : null);
    const stored = typeof window !== 'undefined' ? localStorage.getItem('gh_user') : null;
    if (token && stored) { try { setUser(JSON.parse(stored)); } catch {} }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const res = await authApi.login(email, password);
    const { accessToken, user: u } = res;
    Cookies.set('gh_token', accessToken, { expires: 7 });
    localStorage.setItem('gh_token', accessToken);
    localStorage.setItem('gh_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    Cookies.remove('gh_token');
    localStorage.removeItem('gh_token');
    localStorage.removeItem('gh_user');
    setUser(null);
    window.location.href = '/auth/login';
  }, []);

  return (
    <AuthCtx.Provider value={{ user, isLoading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

/** Role → default portal route */
export function getDefaultRoute(role: UserRole): string {
  switch (role) {
    case 'ADMIN':        return '/admin/dashboard';
    case 'MANUFACTURER': return '/supplier/dashboard';
    case 'LOGISTICS':    return '/logistics/dashboard';
    default:             return '/buyer';
  }
}
