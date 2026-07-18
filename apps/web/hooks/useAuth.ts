'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, VerifyOtpResponse } from '@/lib/api';
import { saveToken, saveRefreshToken, clearTokens, isAuthenticated, getToken } from '@/lib/auth';
import { clearBusinessRolesCache } from '@/lib/businessRoles';

interface User {
  id: string;
  phone: string;
  role: string;
  name?: string;
}

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, otp: string) => Promise<VerifyOtpResponse>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      const stored = localStorage.getItem('cc_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          // ignore parse errors
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (phone: string, otp: string): Promise<VerifyOtpResponse> => {
    setIsLoading(true);
    try {
      const data = await authApi.verifyOtp(phone, otp);
      saveToken(data.accessToken);
      saveRefreshToken(data.refreshToken);
      setUser(data.user);
      localStorage.setItem('cc_user', JSON.stringify(data.user));
      return data;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string): Promise<void> => {
    setIsLoading(true);
    try {
      const data = await authApi.googleLogin(idToken);
      saveToken(data.access_token);
      saveRefreshToken(data.refresh_token);
      const u: User = {
        id: data.user.id,
        phone: data.user.phone,
        role: 'RESIDENT',
        name: data.user.name ?? undefined,
      };
      setUser(u);
      localStorage.setItem('cc_user', JSON.stringify(u));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    localStorage.removeItem('cc_user');
    // Drop the cached business-role list so the next user doesn't inherit it.
    clearBusinessRolesCache();
    setUser(null);
    router.push('/auth');
  }, [router]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user || isAuthenticated(),
    login,
    loginWithGoogle,
    logout,
  };
}
