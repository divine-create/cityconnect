'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Package, ShoppingBag, DollarSign, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { merchantApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];

const STATUS_COLORS: Record<string, 'orange' | 'blue' | 'green' | 'gray' | 'red'> = {
  PENDING: 'orange',
  CONFIRMED: 'blue',
  PREPARING: 'blue',
  READY: 'green',
  DELIVERED: 'green',
  CANCELLED: 'red',
};

function MerchantDashboardContent() {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ['merchantOrders'],
    queryFn: merchantApi.getMyOrders,
    refetchInterval: 30000,
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['merchantProducts'],
    queryFn: merchantApi.getMyProducts,
  });

  const updateStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      merchantApi.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchantOrders'] });
      toast.success('Order status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });

  const todayOrders = orders.filter(
    (o) => new Date(o.createdAt).toDateString() === new Date().toDateString(),
  );
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const pending = orders.filter((o) => o.status === 'PENDING').length;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Merchant Dashboard</h1>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[
          { label: "Today's Orders", value: todayOrders.length, icon: ShoppingBag, color: 'text-blue-600' },
          { label: "Today's Revenue", value: formatCurrency(todayRevenue), icon: DollarSign, color: 'text-[#0f9b58]' },
          { label: 'Pending', value: pending, icon: Clock, color: 'text-orange-500' },
          { label: 'Products', value: products.length, icon: Package, color: 'text-purple-600' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="orders">
        <TabsList className="mb-4">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {loadingOrders ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No orders yet.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="flex items-start justify-between gap-4 p-4">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">#{order.id.slice(-8)}</span>
                        <Badge variant={STATUS_COLORS[order.status] ?? 'gray'}>{order.status}</Badge>
                      </div>
                      <p className="text-sm">
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                      </p>
                      <p className="mt-1 font-semibold">{formatCurrency(order.total)}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                    </div>
                    <Select
                      value={order.status}
                      onValueChange={(status) => updateStatus.mutate({ orderId: order.id, status })}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="products">
          {loadingProducts ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No products yet.
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <Card key={product.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(product.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={product.inStock ? 'green' : 'gray'}>
                        {product.inStock ? 'In stock' : 'Out of stock'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => merchantApi.toggleStock(product.id, !product.inStock)}
                      >
                        Toggle
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [
  { href: '/dashboard/merchant', label: 'Overview' },
];

export default function MerchantDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout title="Merchant" navItems={navItems}>
        <MerchantDashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
