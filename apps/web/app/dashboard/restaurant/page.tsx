'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ShoppingBag, Clock, DollarSign, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { restaurantApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useState } from 'react';

const FOOD_ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'CANCELLED'];

const STATUS_COLOR: Record<string, 'orange' | 'blue' | 'green' | 'gray' | 'red'> = {
  PENDING: 'orange',
  CONFIRMED: 'blue',
  PREPARING: 'blue',
  READY: 'green',
  DELIVERED: 'green',
  CANCELLED: 'red',
};

function RestaurantDashboardContent() {
  const queryClient = useQueryClient();
  const [newItem, setNewItem] = useState({ name: '', price: '', category: '', description: '' });

  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ['restaurantOrders'],
    queryFn: () => restaurantApi.getMyOrders(),
    refetchInterval: 10000,
  });

  const updateStatus = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      restaurantApi.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurantOrders'] });
      toast.success('Order updated');
    },
    onError: () => toast.error('Failed to update order'),
  });

  const addItem = useMutation({
    mutationFn: () =>
      restaurantApi.addMenuItem({
        name: newItem.name,
        price: Number(newItem.price),
        category: newItem.category,
        description: newItem.description || undefined,
      }),
    onSuccess: () => {
      toast.success('Menu item added');
      setNewItem({ name: '', price: '', category: '', description: '' });
      queryClient.invalidateQueries({ queryKey: ['restaurantMenu'] });
    },
    onError: () => toast.error('Failed to add item'),
  });

  const pending = orders.filter((o) => o.status === 'PENDING').length;
  const todayOrders = orders.filter(
    (o) => new Date(o.created_at).toDateString() === new Date().toDateString(),
  );
  const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);

  const stats = [
    { label: 'Pending orders', value: pending, icon: Clock, tint: 'bg-amber-50 text-amber-600' },
    { label: "Today's orders", value: todayOrders.length, icon: ShoppingBag, tint: 'bg-blue-50 text-blue-600' },
    { label: "Today's revenue", value: formatCurrency(todayRevenue), icon: DollarSign, tint: 'bg-emerald-50 text-[#0f9b58]' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Restaurant Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage incoming orders and your menu</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-gray-100">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.tint}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#1a1a2e]">{stat.value}</p>
                <p className="text-xs font-medium text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="orders">
        <TabsList className="mb-5">
          <TabsTrigger value="orders">
            Orders {pending > 0 && <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-xs font-semibold text-white">{pending}</span>}
          </TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {loadingOrders ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">🍽️</div>
              <p className="font-semibold text-[#1a1a2e]">No orders yet</p>
              <p className="mt-1 text-sm text-gray-500">Share your restaurant link to start receiving orders.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Card
                  key={order.id}
                  className={`border-gray-100 transition-shadow hover:shadow-md ${order.status === 'PENDING' ? 'border-amber-200 bg-amber-50/50' : ''}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
                          <Badge variant={STATUS_COLOR[order.status] ?? 'gray'}>{order.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-700">
                          {order.items
                            .map((i) => `${i.menu_item?.name ?? 'Item'} ×${i.quantity}`)
                            .join(', ')}
                        </p>
                        <p className="mt-1.5 text-base font-bold text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</p>
                        {order.delivery_address && (
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            To: {order.delivery_address}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-gray-400">{formatDateTime(order.created_at)}</p>
                      </div>
                      {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                        <Select
                          value={order.status}
                          onValueChange={(status) => updateStatus.mutate({ orderId: order.id, status })}
                          disabled={updateStatus.isPending}
                        >
                          <SelectTrigger className="w-32 shrink-0 rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FOOD_ORDER_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="menu">
          <Card className="border-gray-100">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-[#1a1a2e]">Add menu item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="item-name" className="text-gray-700">Name</Label>
                  <Input
                    id="item-name"
                    placeholder="Jollof Rice"
                    value={newItem.name}
                    onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-price" className="text-gray-700">Price (₦)</Label>
                  <Input
                    id="item-price"
                    type="number"
                    placeholder="2500"
                    value={newItem.price}
                    onChange={(e) => setNewItem((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-category" className="text-gray-700">Category</Label>
                  <Input
                    id="item-category"
                    placeholder="Main"
                    value={newItem.category}
                    onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-desc" className="text-gray-700">Description (optional)</Label>
                  <Input
                    id="item-desc"
                    placeholder="Served with fried plantain"
                    value={newItem.description}
                    onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
              </div>
              <Button
                variant="green"
                onClick={() => addItem.mutate()}
                disabled={!newItem.name || !newItem.price || !newItem.category || addItem.isPending}
                className="w-full rounded-xl sm:w-auto"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Add item
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/restaurant', label: 'Orders & Menu' }];

export default function RestaurantDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout title="Restaurant" navItems={navItems}>
        <RestaurantDashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
