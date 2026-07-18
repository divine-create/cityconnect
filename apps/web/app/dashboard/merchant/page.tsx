'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Package, ShoppingBag, DollarSign, Clock, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { BusinessGuard } from '@/components/BusinessGuard';
import { merchantApi, type CommerceOrder } from '@/lib/api';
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
  const [newItem, setNewItem] = useState({ name: '', price: '', category: '', description: '' });

  const { data: orders = [], isLoading: loadingOrders } = useQuery<CommerceOrder[]>({
    queryKey: ['merchantOrders'],
    queryFn: () => merchantApi.getMyOrders(),
    refetchInterval: 10000,
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['merchantProducts'],
    queryFn: merchantApi.getMyProducts,
  });

  const addProduct = useMutation({
    mutationFn: () =>
      merchantApi.addProduct({
        name: newItem.name,
        price: Number(newItem.price),
        category: newItem.category,
        description: newItem.description || undefined,
      }),
    onSuccess: () => {
      toast.success('Product added');
      setNewItem({ name: '', price: '', category: '', description: '' });
      queryClient.invalidateQueries({ queryKey: ['merchantProducts'] });
    },
    onError: () => toast.error('Failed to add product'),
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
    (o) => new Date(o.created_at).toDateString() === new Date().toDateString(),
  );
  const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const pending = orders.filter((o) => o.status === 'PENDING').length;

  const stats = [
    { label: "Today's orders", value: todayOrders.length, icon: ShoppingBag, tint: 'bg-blue-50 text-blue-600' },
    { label: "Today's revenue", value: formatCurrency(todayRevenue), icon: DollarSign, tint: 'bg-emerald-50 text-[#0f9b58]' },
    { label: 'Pending', value: pending, icon: Clock, tint: 'bg-amber-50 text-amber-600' },
    { label: 'Products', value: products.length, icon: Package, tint: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Merchant Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Track your store orders and products</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {loadingOrders ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">📦</div>
              <p className="font-semibold text-[#1a1a2e]">No orders yet</p>
              <p className="mt-1 text-sm text-gray-500">New orders will appear here as customers buy from your store.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Card key={order.id} className="border-gray-100 transition-shadow hover:shadow-md">
                  <CardContent className="flex items-start justify-between gap-4 p-5">
                    <div className="flex-1">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
                        <Badge variant={STATUS_COLORS[order.status] ?? 'gray'}>{order.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-700">
                        {order.items.map((i) => `${i.product?.name ?? 'Item'} ×${i.quantity}`).join(', ')}
                      </p>
                      <p className="mt-1.5 text-base font-bold text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</p>
                      <p className="mt-0.5 text-xs text-gray-400">{formatDateTime(order.created_at)}</p>
                    </div>
                    <Select
                      value={order.status}
                      onValueChange={(status) => updateStatus.mutate({ orderId: order.id, status })}
                    >
                      <SelectTrigger className="w-36 shrink-0 rounded-xl">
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

        <TabsContent value="products" className="space-y-6">
          <Card className="border-gray-100">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-[#1a1a2e]">Add product</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="item-name" className="text-gray-700">Name</Label>
                  <Input id="item-name" placeholder="Sneakers" value={newItem.name} onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-price" className="text-gray-700">Price (₦)</Label>
                  <Input id="item-price" type="number" placeholder="25000" value={newItem.price} onChange={(e) => setNewItem((p) => ({ ...p, price: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-category" className="text-gray-700">Category</Label>
                  <Input id="item-category" placeholder="Fashion" value={newItem.category} onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-desc" className="text-gray-700">Description (optional)</Label>
                  <Input id="item-desc" placeholder="Size 42 running shoes" value={newItem.description} onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))} />
                </div>
              </div>
              <Button
                variant="green"
                onClick={() => addProduct.mutate()}
                disabled={!newItem.name || !newItem.price || !newItem.category || addProduct.isPending}
                className="w-full rounded-xl sm:w-auto"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Add product
              </Button>
            </CardContent>
          </Card>

          {loadingProducts ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">🛒</div>
              <p className="font-semibold text-[#1a1a2e]">No products yet</p>
              <p className="mt-1 text-sm text-gray-500">Add products so customers can start ordering.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <Card key={product.id} className="border-gray-100 transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="font-semibold text-[#1a1a2e]">{product.name}</p>
                      <p className="text-sm font-medium text-[#0f9b58]">{formatCurrency(product.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={product.inStock ? 'green' : 'gray'}>
                        {product.inStock ? 'In stock' : 'Out of stock'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => merchantApi.toggleStock(product.id, !product.inStock).then(() => queryClient.invalidateQueries({ queryKey: ['merchantProducts'] }))}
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
      <BusinessGuard role="merchant">
        <DashboardLayout title="Merchant" navItems={navItems}>
          <MerchantDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
