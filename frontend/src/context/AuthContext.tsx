import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import authService from '../services/authService';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'ADMIN';
  profileImage?: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth Provider Component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state on app load
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const currentUser = await authService.getCurrentUser();
        const validUser: User = {
          id: currentUser.id,
          username: currentUser.username,
          email: currentUser.email,
          role: currentUser.role as 'CUSTOMER' | 'RESTAURANT' | 'ADMIN',
          profileImage: currentUser.profileImage,
          isVerified: currentUser.isVerified
        };
        setUser(validUser);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await authService.login({ email, password });
      if (response.token && response.user) {
        localStorage.setItem('token', response.token);

        const user: User = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          role: response.user.role as 'CUSTOMER' | 'RESTAURANT' | 'ADMIN',
          profileImage: response.user.profileImage,
          isVerified: response.user.isVerified ?? false
        };

        setUser(user);
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await authService.register({
        ...userData,
        role: userData.role || 'CUSTOMER'
      });

      if (response.token && response.user) {
        localStorage.setItem('token', response.token);

        const user: User = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
          role: response.user.role as 'CUSTOMER' | 'RESTAURANT' | 'ADMIN',
          profileImage: response.user.profileImage,
          isVerified: response.user.isVerified ?? false
        };

        setUser(user);
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};