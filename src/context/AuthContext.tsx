import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import { supabaseClient } from '../lib/supabase';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPasswordRecovery: boolean;
  theme: 'light' | 'dark';
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  toggleTheme: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  completePasswordRecovery: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dopamineflow_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply dark class to html document element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    try {
      localStorage.setItem('dopamineflow_theme', theme);
    } catch (e) {
      // storage unavailable
    }
  }, [theme]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Initial session check
  useEffect(() => {
    let isMounted = true;

    const subscription = supabaseClient?.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsPasswordRecovery(false);
        return;
      }

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (session && ['INITIAL_SESSION', 'SIGNED_IN', 'TOKEN_REFRESHED', 'USER_UPDATED', 'PASSWORD_RECOVERY'].includes(event)) {
        window.setTimeout(() => {
          api
            .getCurrentUser()
            .then(({ user: restoredUser }) => {
              if (!isMounted) return;
              setUser(restoredUser);
              if (restoredUser?.settings?.theme) {
                setTheme(restoredUser.settings.theme === 'light' ? 'light' : 'dark');
              }
            })
            .catch((error) => {
              console.warn('Could not refresh the authenticated user', error);
            });
        }, 0);
      }
    }).data.subscription;

    async function loadSession() {
      try {
        const res = await api.getCurrentUser();
        if (res && res.user) {
          setUser(res.user);
          if (res.user.settings?.theme === 'light') {
            setTheme('light');
          } else {
            setTheme('dark');
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.warn('Initial authentication check failed', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadSession();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { user: signedInUser } = await api.login(email, password);
      setUser(signedInUser);
      showToast(`Welcome back, ${signedInUser.name}!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await api.register(name, email, password);
      if (result.user) setUser(result.user);
      if (result.confirmationPending) {
        showToast('Check your email to verify your address and finish registration.', 'success');
      } else {
        showToast('Account created successfully! Welcome to DopamineFlow.', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      await api.forgotPassword(email);
      showToast(
        'If an account exists with that email, password reset instructions will be sent.',
        'success'
      );
    } catch (err: any) {
      showToast(err.message || 'Could not send password reset instructions.', 'error');
      throw err;
    }
  };

  const completePasswordRecovery = async (password: string) => {
    try {
      await api.resetPassword(password);
      setIsPasswordRecovery(false);
      showToast('Password updated. You are signed in.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update your password.', 'error');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.logout();
      setUser(null);
      showToast('You have been signed out successfully.', 'info');
    } catch (error: any) {
      showToast(error.message || 'Sign-out failed. Please try again.', 'error');
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const { user: updated } = await api.updateProfile(data);
      setUser(updated);
      showToast('Profile updated successfully', 'success');
    } catch (e: any) {
      showToast('Failed to update profile', 'error');
    }
  };

  const refreshUser = async () => {
    try {
      const res = await api.getCurrentUser();
      if (res && res.user) {
        setUser(res.user);
      }
    } catch (e) {
      console.warn('Failed to refresh user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isPasswordRecovery,
        theme,
        toasts,
        showToast,
        removeToast,
        toggleTheme,
        login,
        register,
        requestPasswordReset,
        completePasswordRecovery,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
