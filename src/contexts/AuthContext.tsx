import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { mockUsers, type UserInfo, type LoginParams } from '../mock/data';

interface AuthContextType {
  currentUser: UserInfo | null;
  token: string | null;
  login: (params: LoginParams) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  token: null,
  login: async () => false,
  logout: () => {},
  hasPermission: () => false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('nbu_token'));

  useEffect(() => {
    if (token) {
      const savedUser = localStorage.getItem('nbu_user');
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem('nbu_user');
          localStorage.removeItem('nbu_token');
          setToken(null);
        }
      }
    }
  }, [token]);

  const login = useCallback(async (params: LoginParams): Promise<boolean> => {
    const user = mockUsers.find(
      (u) => u.username === params.username && u.password === params.password
    );
    if (user) {
      const fakeToken = `jwt_${user.id}_${Date.now()}`;
      const userInfo: UserInfo = {
        id: user.id,
        username: user.username,
        realName: user.realName,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
        avatar: user.avatar,
      };
      setToken(fakeToken);
      setCurrentUser(userInfo);
      localStorage.setItem('nbu_token', fakeToken);
      localStorage.setItem('nbu_user', JSON.stringify(userInfo));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('nbu_token');
    localStorage.removeItem('nbu_user');
  }, []);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!currentUser) return false;
      if (currentUser.role === 'admin') return true;
      return currentUser.permissions.includes(permission);
    },
    [currentUser]
  );

  return (
    <AuthContext.Provider value={{ currentUser, token, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
