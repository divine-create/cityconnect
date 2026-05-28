'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CartDrawer, CartItem } from '@/components/CartDrawer';
import { foodApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);

  const { data: restaurant, isLoading: loadingRestaurant } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => foodApi.getRestaurant(id),
  });

  const { data: menu = [], isLoading: loadingMenu } = useQuery({
    queryKey: ['menu', id],
    queryFn: () => foodApi.getMenu(id),
  });

  const categories = Array.from(new Set(menu.map((item) => item.category)));

  const addToCart = (item: { id: string; name: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((c) => c.id !== id));
    } else {
      setCart((prev) => prev.map((c) => c.id === id ? { ...c, quantity } : c));
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    try {
      await foodApi.placeOrder(
        id,
        cart.map((item) => ({ menuItemId: item.id, quantity: item.quantity })),
      );
      toast.success('Order placed successfully!');
      setCart([]);
    } catch {
      toast.error('Failed to place order. Please try again.');
    }
  };

  if (loadingRestaurant) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-6 h-4 w-64" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => router.back()} className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Header */}
      {restaurant && (
        <div className="mb-8 rounded-xl border bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1a1a2e]">{restaurant.name}</h1>
              <p className="text-muted-foreground">{restaurant.cuisine_type}</p>
              <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                {restaurant.avg_rating !== undefined && (
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {Number(restaurant.avg_rating).toFixed(1)}
                  </span>
                )}
                {restaurant.prep_time_min !== undefined && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {restaurant.prep_time_min} min
                  </span>
                )}
              </div>
            </div>
            <Badge variant={restaurant.is_open ? 'green' : 'gray'}>
              {restaurant.is_open ? 'Open' : 'Closed'}
            </Badge>
          </div>
        </div>
      )}

      {/* Menu */}
      {loadingMenu ? (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((category) => (
            <div key={category}>
              <h2 className="mb-3 text-lg font-semibold text-[#1a1a2e]">{category}</h2>
              <div className="space-y-3">
                {menu
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border bg-white p-4"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        {item.description && (
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        )}
                        <p className="mt-1 font-semibold text-[#0f9b58]">{formatCurrency(item.price)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="green"
                        onClick={() => addToCart({ id: item.id, name: item.name, price: item.price })}
                        disabled={!item.isAvailable || !restaurant?.is_open}
                      >
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        Add
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <CartDrawer
        items={cart}
        onUpdateQuantity={updateQuantity}
        onRemove={(id) => setCart((prev) => prev.filter((c) => c.id !== id))}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
