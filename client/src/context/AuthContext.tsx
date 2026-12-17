import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../services/api';

export type AuthRole = { id: number; slug: string; name: string };

export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
  roles: AuthRole[];
  capabilities: string[];
  status: string;
  phone?: string | null;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  asApplicant?: boolean;
  acceptTerms: true;
  termsVersion: string;
  privacyVersion?: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  hasCapability: (cap: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isSuper(user: User | null) {
  if (!user) return false;
  if (user.role === 'super_administrator' || user.role === 'super_admin') return true;
  return user.roles?.some((r) => r.slug === 'super_administrator' || r.slug === 'super_admin') ?? false;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await api.get<{ user: User }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function login(email: string, password: string) {
    const res = await api.post<{ user: User }>('/api/auth/login', { email, password });
    setUser(res.user);
  }

  async function register(input: RegisterInput) {
    const res = await api.post<{ user: User }>('/api/auth/register', input);
    setUser(res.user);
  }

  async function logout() {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setUser(null);
    }
  }

  const hasCapability = useCallback(
    (cap: string) => {
      if (!user) return false;
      if (isSuper(user)) return true;
      return user.capabilities?.includes(cap) ?? false;
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh, register, hasCapability }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
