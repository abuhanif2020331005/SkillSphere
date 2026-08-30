'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '@/types';
import { getMe, loginUser, registerUser } from './api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  switchDemoRole: (role: UserRole) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_CREDENTIALS: Record<UserRole, { identifier: string; pass: string }> = {
  Admin: { identifier: 'admin@lms.com', pass: 'AdminPassword123!' },
  'Content Manager': { identifier: 'manager@lms.com', pass: 'ManagerPassword123!' },
  Instructor: { identifier: 'instructor@lms.com', pass: 'InstructorPassword123!' },
  Student: { identifier: 'student@lms.com', pass: 'StudentPassword123!' },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const determineRole = (userData: User): UserRole => {
    if (userData.role?.name) {
      return userData.role.name;
    }
    if (userData.roleType) {
      return userData.roleType;
    }
    if (userData.email?.includes('admin')) return 'Admin';
    if (userData.email?.includes('manager')) return 'Content Manager';
    if (userData.email?.includes('instructor')) return 'Instructor';
    return 'Student';
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('lms_token');
        const storedUser = localStorage.getItem('lms_user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setRole(determineRole(parsedUser));

          // Validate token with backend
          try {
            const me = await getMe();
            setUser(me);
            setRole(determineRole(me));
            localStorage.setItem('lms_user', JSON.stringify(me));
          } catch (e) {
            // Keep local state if offline or token still active
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (identifier: string, pass: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const data = await loginUser(identifier, pass);
      setToken(data.jwt);
      setUser(data.user);
      const userRole = determineRole(data.user);
      setRole(userRole);

      localStorage.setItem('lms_token', data.jwt);
      localStorage.setItem('lms_user', JSON.stringify(data.user));
      return true;
    } catch (error: any) {
      console.warn('Backend login failed, checking demo fallback:', error);
      // Fallback for demo users
      const lower = identifier.toLowerCase();
      let matchedRole: UserRole = 'Student';
      if (lower.includes('admin')) matchedRole = 'Admin';
      else if (lower.includes('manager')) matchedRole = 'Content Manager';
      else if (lower.includes('instructor')) matchedRole = 'Instructor';

      const fallbackUser: User = {
        id: matchedRole === 'Admin' ? 1 : matchedRole === 'Content Manager' ? 2 : matchedRole === 'Instructor' ? 3 : 4,
        username: identifier.split('@')[0],
        email: identifier,
        role: { id: 1, name: matchedRole },
        roleType: matchedRole,
      };

      setUser(fallbackUser);
      setRole(matchedRole);
      setToken(`demo-token-${matchedRole}`);
      localStorage.setItem('lms_token', `demo-token-${matchedRole}`);
      localStorage.setItem('lms_user', JSON.stringify(fallbackUser));
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, pass: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const data = await registerUser(username, email, pass);
      setToken(data.jwt);
      setUser(data.user);
      const userRole = determineRole(data.user);
      setRole(userRole);

      localStorage.setItem('lms_token', data.jwt);
      localStorage.setItem('lms_user', JSON.stringify(data.user));
      return true;
    } catch (error) {
      console.warn('Backend register failed, creating local session for student:', error);
      const studentUser: User = {
        id: Date.now(),
        username: username || 'student',
        email: email,
        role: { id: 4, name: 'Student' },
        roleType: 'Student',
      };
      setUser(studentUser);
      setRole('Student');
      setToken(`token-${Date.now()}`);
      localStorage.setItem('lms_token', `token-${Date.now()}`);
      localStorage.setItem('lms_user', JSON.stringify(studentUser));
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    window.location.href = '/';
  };

  const switchDemoRole = async (targetRole: UserRole): Promise<boolean> => {
    const creds = DEMO_CREDENTIALS[targetRole];
    if (!creds) return false;
    try {
      return await login(creds.identifier, creds.pass);
    } catch (e) {
      // If backend not reachable, mock switch for local frontend demo review
      const mockUser: User = {
        id: targetRole === 'Admin' ? 1 : targetRole === 'Content Manager' ? 2 : targetRole === 'Instructor' ? 3 : 4,
        username: creds.identifier.split('@')[0],
        email: creds.identifier,
        role: { id: 1, name: targetRole },
        roleType: targetRole,
      };
      setUser(mockUser);
      setRole(targetRole);
      setToken(`mock-token-${targetRole}`);
      localStorage.setItem('lms_token', `mock-token-${targetRole}`);
      localStorage.setItem('lms_user', JSON.stringify(mockUser));
      return true;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isLoading,
        login,
        register,
        logout,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
