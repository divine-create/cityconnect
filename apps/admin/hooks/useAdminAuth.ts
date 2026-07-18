'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { apiClient } from '../lib/api';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function useAdminAuth() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('cc_admin_token');
      if (!token) {
        setIsLoading(false);
        if (pathname !== '/login') router.push('/login');
        return;
      }

      try {
        const { data } = await apiClient.get<AdminUser>('/admin/auth/me');
        setAdmin(data);
        if (pathname === '/login') router.push('/');
      } catch (err) {
        localStorage.removeItem('cc_admin_token');
        if (pathname !== '/login') router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();

    const handleAuthExpired = () => {
      setAdmin(null);
      if (pathname !== '/login') router.push('/login');
    };

    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, [pathname, router]);

  const logout = () => {
    localStorage.removeItem('cc_admin_token');
    setAdmin(null);
    router.push('/login');
  };

  return { admin, isLoading, logout };
}
