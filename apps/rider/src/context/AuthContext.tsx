import React, { createContext, useContext, useState } from 'react';
import { MOCK_USER_ID, MOCK_TOKEN } from '../api/client';

type User = {
  id: string;
  phone: string;
  name: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>({
    id: MOCK_USER_ID,
    name: 'Test Rider',
    phone: '+2348000000002',
  });
  const [token, setToken] = useState<string | null>(MOCK_TOKEN);

  const login = () => {
    setUser({
      id: MOCK_USER_ID,
      name: 'Test Rider',
      phone: '+2348000000002',
    });
    setToken(MOCK_TOKEN);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
