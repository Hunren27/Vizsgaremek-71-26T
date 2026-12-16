import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { authService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import type { LoginInput, RegisterInput, User } from '../models/User';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const revision = useRef(0);

  function applyUser(next: User | null) {
    revision.current++;
    setUser(next);
    setError(null);
    setLoading(false);
  }

  useEffect(() => {
    async function refresh() {
      const request = ++revision.current;
      try {
        const current = await authService.currentUser();
        if (request === revision.current) applyUser(current);
      } catch (err) {
        if (request === revision.current) {
          setError(err);
          setLoading(false);
        }
      }
    }

    const expire = () => applyUser(null);
    void refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('session-expired', expire);
    const timer = window.setInterval(refresh, 300_000);
    return () => {
      revision.current++;
      window.removeEventListener('focus', refresh);
      window.removeEventListener('session-expired', expire);
      window.clearInterval(timer);
    };
  }, []);

  async function login(input: LoginInput) {
    const { user } = await authService.login(input);
    applyUser(user);
    return user;
  }

  async function register(input: RegisterInput) {
    const { user } = await authService.register(input);
    applyUser(user);
    return user;
  }

  async function logout() {
    try {
      await authService.logout();
      applyUser(null);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated: user !== null, isAdmin: user?.role === 'ADMIN',
      isLoading, login, register, logout,
    }}>
      {error !== null && <ErrorAlert error={error} />}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth requires an AuthProvider');
  return ctx;
}
