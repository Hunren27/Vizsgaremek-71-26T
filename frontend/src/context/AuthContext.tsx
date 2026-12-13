import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService } from '../api';
import { AUTH_TOKEN_KEY } from '../api/http/HttpClient';
import type { LoginInput, RegisterInput, User, UserRole } from '../models/User';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  loginAsDemo: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_STORAGE_KEY = 'webshop_auth_user';

function loadInitialUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadInitialUser);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }, [user]);

  async function login(input: LoginInput) {
    const data = await authService.login(input);
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
  }

  async function register(input: RegisterInput) {
    const data = await authService.register(input);
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.user);
  }

  function loginAsDemo(role: UserRole) {
    const demoUser: User =
      role === 'ADMIN'
        ? { id: 1, name: 'Teszt Admin', email: 'admin@webshop.hu', role: 'ADMIN' }
        : { id: 2, name: 'Teszt Vásárló', email: 'vasarlo@webshop.hu', role: 'CUSTOMER' };

    localStorage.setItem(AUTH_TOKEN_KEY, `demo-jwt-token-${role.toLowerCase()}`);
    setUser(demoUser);
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        loginAsDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('A useAuth csak az AuthProvideren belül használható!');
  }
  return ctx;
}
