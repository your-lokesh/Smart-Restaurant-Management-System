import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthUser, RoleName } from '../types/auth';
import { loginApi, logoutApi, getMeApi } from '../api/auth';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  switchDemoRole: (role: RoleName) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'aura_auth_token';

// Demo credentials for quick 1-click role testing
const DEMO_CREDENTIALS: Record<RoleName, { email: string; pass: string }> = {
  ADMIN: { email: 'admin@restaurant.com', pass: 'Admin@123' },
  MANAGER: { email: 'manager@restaurant.com', pass: 'Manager@123' },
  WAITER: { email: 'waiter@restaurant.com', pass: 'Waiter@123' },
  KITCHEN: { email: 'kitchen@restaurant.com', pass: 'Kitchen@123' },
  CASHIER: { email: 'cashier@restaurant.com', pass: 'Cashier@123' },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore authenticated session from localStorage
  const restoreSession = useCallback(async (savedToken: string) => {
    try {
      const userData = await getMeApi(savedToken);
      setUser(userData);
      setToken(savedToken);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved) {
      restoreSession(saved);
    } else {
      setIsLoading(false);
    }
  }, [restoreSession]);

  const login = async (emailOrUsername: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await loginApi(emailOrUsername, password);
      localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (token) {
      try {
        await logoutApi(token);
      } catch {
        // ignore logout errors
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  const switchDemoRole = async (role: RoleName) => {
    const creds = DEMO_CREDENTIALS[role];
    if (creds) {
      await login(creds.email, creds.pass);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
