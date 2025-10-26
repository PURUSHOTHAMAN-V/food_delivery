import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import authService from '../services/authService';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  role: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN';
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
    let userSet = false;

    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Always fetch current user data from API
        const userData = await authService.getCurrentUser();
        const user: User = {
          id: userData.id,
          username: userData.username,
          email: userData.email,
          role: userData.role as 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN',
          profileImage: undefined,
          isVerified: true
        };
        setUser(user);
        // Update stored user data for persistence
        localStorage.setItem('demoUser', JSON.stringify(user));
        userSet = true;
      }
    } catch (error: any) {
      console.error('Auth initialization error:', error);
      // Clear invalid tokens on auth errors, but keep demoUser for offline mode
      localStorage.removeItem('token');
      // Don't remove demoUser here - let it fall back to demoUser if available
    }

    // If no user set from API, check demoUser for persistence
    if (!userSet) {
      const demoUser = localStorage.getItem('demoUser');
      if (demoUser) {
        try {
          const userData = JSON.parse(demoUser);
          setUser(userData);
          userSet = true;
        } catch (error) {
          console.error('Error parsing demo user:', error);
          localStorage.removeItem('demoUser');
        }
      }
    }

    setIsLoading(false);
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);

      // Use real API service only (no demo fallback)
      const response = await authService.login({ username: email, password });

      if (response.success && response.token && response.user) {
        localStorage.setItem('token', response.token);

        const user: User = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
            role: response.user.role as 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN',
          profileImage: undefined,
          isVerified: true
        };

        setUser(user);
        // Store user data for persistence on refresh
        localStorage.setItem('demoUser', JSON.stringify(user));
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
      
      // Use real API service only (no demo fallback)
      const response = await authService.register({
        ...userData,
        role: userData.role || 'CUSTOMER'
      });
      
      if (response.success && response.token && response.user) {
        localStorage.setItem('token', response.token);
        
        const user: User = {
          id: response.user.id,
          username: response.user.username,
          email: response.user.email,
            role: response.user.role as 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN',
          profileImage: undefined,
          isVerified: false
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
    localStorage.removeItem('demoUser');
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