'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

export type UserRole = 'ADMIN' | 'MANUFACTURER' | 'BUYER' | 'LOGISTICS';

interface User { 
  id: string; email: string; name: string; role: UserRole; phone?: string;
  manufacturer?: { status: string };
  logistics?: { status: string };
  buyer?: { id: string; company?: string; phone?: string; city?: string; state?: string };
}
interface Ctx {
  user: User | null;
  isLoading: boolean;
  initialized: boolean;
  isAuthenticated: boolean;
  login: (e: string, p: string) => Promise<User>;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}


const AuthCtx = createContext<Ctx>({ 
  user: null, 
  isLoading: true, 
  initialized: false, 
  isAuthenticated: false, 
  login: async () => ({} as User), 
  setAuth: () => {},
  logout: () => {} 
});


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const setAuth = useCallback((token: string, u: User) => {
    Cookies.set('gh_token', token, { expires: 7 });
    localStorage.setItem('gh_token', token);
    localStorage.setItem('gh_user', JSON.stringify(u));
    setUser(u);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const res = await authApi.login(email, password);
    const { accessToken, user: u } = res;
    setAuth(accessToken, u);
    return u;
  }, [setAuth]);


  const logout = useCallback(() => {
    Cookies.remove('gh_token');
    localStorage.removeItem('gh_token');
    localStorage.removeItem('gh_user');
    setUser(null);
    window.location.href = '/auth/login';
  }, []);

  useEffect(() => {
    const init = async () => {
      const token = Cookies.get('gh_token') || (typeof window !== 'undefined' ? localStorage.getItem('gh_token') : null);
      if (token) {
        try {
          const res = await authApi.me();
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('gh_user', JSON.stringify(res.data));
          }
        } catch (err) {
          console.error('Failed to refresh user profile', err);
          // If token is invalid, clear it
          logout();
        }
      }
      setIsLoading(false);
      setInitialized(true);
    };
    init();
  }, [logout]);

  return (
    <AuthCtx.Provider value={{ user, isLoading, initialized, isAuthenticated: !!user, login, setAuth, logout }}>
      {children}
    </AuthCtx.Provider>
  );

}

export const useAuth = () => useContext(AuthCtx);

/** Role → default portal route with status check */
export function getDefaultRoute(user: User): string {
  if (user.role === 'ADMIN') return '/admin/dashboard';
  
  if (user.role === 'LOGISTICS') {
    const status = user.logistics?.status;
    if (status === 'PENDING' || status === 'PENDING_APPROVAL') return '/logistics/pending-approval';
    if (status === 'REJECTED') return '/logistics/rejected';
    return '/logistics/dashboard';
  }

  if (user.role === 'MANUFACTURER') {
    const status = user.manufacturer?.status;
    if (status === 'PENDING' || status === 'PENDING_APPROVAL') return '/supplier/pending-approval';
    if (status === 'REJECTED') return '/auth/login'; // Or a rejected page
    return '/supplier/dashboard';
  }

  return '/buyer/dashboard';
}
