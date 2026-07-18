'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CartDrawer, CartItem } from '@/components/CartDrawer';
import { commerceApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

export default function MerchantPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const { data: merchant, isLoading: loadingMerchant } = useQuery({
    queryKey: ['merchant', id],
    queryFn: () => commerceApi.getMerchant(id),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products', id],
    queryFn: () => commerceApi.getProducts(id),
  });

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const addToCart = (item: { id: string; name: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { ...item, quantity: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) { router.push('/auth'); return; }
    if (!deliveryAddress.trim()) {
      toast.error('Please enter your delivery address');
      return;
    }
    try {
      const order = await commerceApi.placeOrder(
        id,
        cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        deliveryAddress.trim(),
      );
      toast.success('Order placed!');
      setCart([]);
      router.push(`/shops/order/${order.id}`);
    } catch { toast.error('Failed to place order.'); }
  };

  if (loadingMerchant) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-6 h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => router.back()} className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {merchant && (
        <div className="mb-8 rounded-xl border bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1a1a2e]">{merchant.name}</h1>
              <Badge variant="purple" className="mt-1">{merchant.category}</Badge>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {merchant.address}
              </p>
            </div>
            <Badge variant={merchant.is_open ? 'green' : 'gray'}>
              {merchant.is_open ? 'Open' : 'Closed'}
            </Badge>
          </div>
        </div>
      )}

      {loadingProducts ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => (
            <div key={cat}>
              <h2 className="mb-3 text-lg font-semibold">{cat}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {products.filter((p) => p.category === cat).map((product) => (
                  <div key={product.id} className="rounded-lg border bg-white p-4">
                    <div className="mb-2 flex h-24 items-center justify-center rounded-lg bg-gray-100">
                      <span className="text-3xl">📦</span>
                    </div>
                    <p className="font-medium">{product.name}</p>
                    {product.description && (
                      <p className="text-sm text-muted-foreground">{product.description}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <p className="font-bold text-[#0f9b58]">{formatCurrency(product.price)}</p>
                      <Button
                        size="sm"
                        variant="green"
                        onClick={() => addToCart({ id: product.id, name: product.name, price: product.price })}
                        disabled={!product.inStock || !merchant?.is_open}
                      >
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        {product.inStock ? 'Add' : 'Out of stock'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {cart.length > 0 && (
        <div className="fixed bottom-24 left-1/2 z-40 w-full max-w-sm -translate-x-1/2 rounded-2xl border bg-white px-4 py-3 shadow-lg">
          <Label htmlFor="delivery-address" className="mb-1 block text-sm font-medium">
            Delivery address
          </Label>
          <Input
            id="delivery-address"
            className="rounded-xl border-gray-200 focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
            placeholder="e.g. 12 Admiralty Way, Lekki Phase 1"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
        </div>
      )}

      <CartDrawer
        items={cart}
        onUpdateQuantity={(id, qty) => {
          if (qty <= 0) setCart((prev) => prev.filter((c) => c.id !== id));
          else setCart((prev) => prev.map((c) => c.id === id ? { ...c, quantity: qty } : c));
        }}
        onRemove={(id) => setCart((prev) => prev.filter((c) => c.id !== id))}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
