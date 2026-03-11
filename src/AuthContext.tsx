import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from './types';
import { api } from './api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('expense_tracker_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { user } = await api.auth.me();
        setUser(user);
      } catch (err: any) {
        localStorage.removeItem('expense_tracker_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (data: any) => {
    try {
      const { user, token } = await api.auth.login(data);
      localStorage.setItem('expense_tracker_token', token);
      setUser(user);
    } catch (err: any) {
      localStorage.removeItem('expense_tracker_token');
      setUser(null);
      throw err;
    }
  };

  const register = async (data: any) => {
    try {
      const { user, token } = await api.auth.register(data);
      localStorage.setItem('expense_tracker_token', token);
      setUser(user);
    } catch (err: any) {
      localStorage.removeItem('expense_tracker_token');
      setUser(null);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('expense_tracker_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
