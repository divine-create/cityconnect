import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client';

export type User = {
  id: string;
  phone: string;
  name: string;
  avatar_url?: string;
  district_id?: string | null;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  isOnboarded: boolean;
  loginWithGoogle: (idToken: string) => Promise<User>;
  completeOnboarding: (phone: string, districtId: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  isOnboarded: false,
  loginWithGoogle: async () => { throw new Error('Not implemented'); },
  completeOnboarding: async () => { throw new Error('Not implemented'); },
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profile = await apiClient('/auth/me');
      setUser(profile);
    } catch (err) {
      console.error('Failed to load profile on boot:', err);
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // If a token exists, fetch profile on bootstrap
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loginWithGoogle = async (idToken: string) => {
    try {
      setLoading(true);
      // Send Google's signed ID token; the API verifies it server-side.
      const res = await apiClient('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ id_token: idToken }),
      });

      setToken(res.access_token);
      setUser(res.user);
      return res.user;
    } catch (error) {
      console.error('Google login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async (phone: string, districtId: string) => {
    if (!user) throw new Error('User session is required');
    try {
      setLoading(true);
      const updated = await apiClient('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          phone,
          district_id: districtId,
        }),
      });

      setUser(updated);
      return updated;
    } catch (error) {
      console.error('Onboarding failed to complete:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const isOnboarded = !!(user && !user.phone.startsWith('google-') && user.district_id);

  return (
    <AuthContext.Provider value={{ user, token, loading, isOnboarded, loginWithGoogle, completeOnboarding, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
