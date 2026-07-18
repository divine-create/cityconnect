'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../lib/api';
import { ReceiptText } from 'lucide-react';

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/orders');
      return res.data;
    },
    refetchInterval: 30000,
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Unified Orders Ledger</h1>
        <p className="mt-1 text-sm text-gray-500">Cross-vertical view of all transactions</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <ReceiptText className="h-5 w-5 text-gray-500" />
            Recent Orders
          </h3>
        </div>
        <div className="p-6">
          {isLoading ? (
            <div className="py-8 text-center text-gray-500">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="py-8 text-center text-gray-500">No orders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-600">
                <thead className="border-b bg-gray-50 text-xs uppercase text-gray-700">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Order ID</th>
                    <th className="px-6 py-3 font-semibold">Vertical</th>
                    <th className="px-6 py-3 font-semibold">Customer Phone</th>
                    <th className="px-6 py-3 font-semibold">Merchant</th>
                    <th className="px-6 py-3 font-semibold">Amount</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((o: any) => (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs">{o.id.split('-')[0]}</td>
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-900">{o.vertical}</td>
                      <td className="whitespace-nowrap px-6 py-4">{o.customer_phone}</td>
                      <td className="whitespace-nowrap px-6 py-4">{o.merchant_name}</td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium">₦{Number(o.total_amount).toLocaleString()}</td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.status === 'DELIVERED' ? 'bg-green-100 text-green-800' : o.status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-400">
                        {new Date(o.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
