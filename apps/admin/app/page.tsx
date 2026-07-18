'use client';

import { useQuery } from '@tanstack/react-query';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { apiClient } from '../lib/api';

export default function DashboardPage() {
  const { admin, isLoading: isAuthLoading } = useAdminAuth();

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['adminStatsOverview'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/stats/overview');
      return res.data;
    },
    enabled: !!admin,
  });

  if (isAuthLoading || !admin) {
    return <div className="p-8 text-gray-500">Loading...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="mb-8 text-2xl font-bold">Welcome back, {admin.name}</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Active Riders</h3>
          <p className="mt-2 text-3xl font-semibold">
            {isStatsLoading ? '...' : stats?.activeRiders ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Orders Today</h3>
          <p className="mt-2 text-3xl font-semibold">
            {isStatsLoading ? '...' : stats?.ordersToday ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Revenue Today</h3>
          <p className="mt-2 text-3xl font-semibold">
            ₦{isStatsLoading ? '...' : (stats?.revenueToday ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>
    </div>
  );
}
