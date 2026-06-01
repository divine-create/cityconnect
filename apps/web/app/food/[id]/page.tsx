'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { CartDrawer, CartItem } from '@/components/CartDrawer';
import { foodApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSavedAddresses, saveAddress, type SavedAddress } from '@/lib/userPrefs';

const cartKey = (restaurantId: string) => `cc.cart.${restaurantId}`;

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [addressNote, setAddressNote] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  useEffect(() => {
    setSavedAddresses(getSavedAddresses());
  }, []);

  // Cart persists across sessions, scoped per restaurant.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(cartKey(id));
      if (raw) setCart(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setCartLoaded(true);
  }, [id]);

  useEffect(() => {
    if (!cartLoaded) return;
    try {
      window.localStorage.setItem(cartKey(id), JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart, cartLoaded, id]);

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

  const updateNotes = (itemId: string, notes: string) => {
    setCart((prev) => prev.map((c) => (c.id === itemId ? { ...c, notes } : c)));
  };

  const selectAddress = (addr: SavedAddress) => {
    setDeliveryAddress(addr.address);
    setAddressNote(addr.note ?? '');
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error('Please enter your delivery address');
      return;
    }
    try {
      const order = await foodApi.placeOrder(
        id,
        cart.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          notes: item.notes?.trim() || undefined,
        })),
        deliveryAddress.trim(),
        addressNote.trim() || undefined,
      );
      saveAddress(deliveryAddress.trim(), addressNote.trim() || undefined);
      toast.success('Order placed! Tracking your delivery.');
      setCart([]);
      try {
        window.localStorage.removeItem(cartKey(id));
      } catch {
        /* ignore */
      }
      router.push(`/food/order/${order.id}`);
    } catch {
      toast.error('Failed to place order. Check your wallet balance and try again.');
    }
  };

  if (loadingRestaurant) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-6 h-44 w-full rounded-2xl" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => router.back()} className="mb-4 flex items-center gap-1 text-sm text-gray-500 transition hover:text-[#0f9b58]">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Header */}
      {restaurant && (
        <div className="mb-8 overflow-hidden rounded-2xl border bg-white shadow-sm">
          {/* Cover */}
          <div className="gradient-food relative flex h-44 items-center justify-center overflow-hidden">
            <span className="text-6xl drop-shadow-sm">🍔</span>
            <span className={`absolute right-4 top-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              restaurant.is_open ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${restaurant.is_open ? 'bg-green-500' : 'bg-gray-400'}`} />
              {restaurant.is_open ? 'Open' : 'Closed'}
            </span>
          </div>

          <div className="p-6">
            <h1 className="text-2xl font-bold text-[#1a1a2e]">{restaurant.name}</h1>
            <p className="text-gray-500">{restaurant.cuisine_type}</p>
            <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
              {restaurant.avg_rating !== undefined && (
                <span className="flex items-center gap-1 font-medium text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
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
        </div>
      )}

      {/* Menu */}
      {loadingMenu ? (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      ) : menu.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-white py-16 text-center">
          <div className="mb-3 text-5xl">🍽️</div>
          <p className="font-medium text-gray-900">No menu yet</p>
          <p className="mt-1 text-sm text-gray-500">This restaurant hasn&apos;t added any dishes.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((category) => (
            <div key={category}>
              <h2 className="mb-3 text-lg font-semibold text-[#1a1a2e]">{category}</h2>
              <div className="space-y-3">
                {menu
                  .filter((item) => item.category === category)
                  .map((item) => {
                    const available = (item.is_available ?? item.isAvailable) !== false;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between rounded-2xl border bg-white p-4 shadow-sm card-lift ${available ? '' : 'opacity-60'}`}
                      >
                        {item.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="mr-3 h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                        )}
                        <div className="flex-1 pr-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-medium text-[#1a1a2e]">{item.name}</p>
                            {item.is_popular && (
                              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">🔥 Most ordered</span>
                            )}
                            {item.is_staff_pick && (
                              <span className="rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">⭐ Staff pick</span>
                            )}
                            {!available && (
                              <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">Sold out</span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-500">{item.description}</p>
                          )}
                          <p className="mt-1 font-semibold text-[#0f9b58]">{formatCurrency(item.price)}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="green"
                          className="rounded-2xl active:scale-95"
                          onClick={() => addToCart({ id: item.id, name: item.name, price: item.price })}
                          disabled={!available || !restaurant?.is_open}
                        >
                          <Plus className="mr-1 h-3.5 w-3.5" />
                          Add
                        </Button>
                      </div>
                    );
                  })}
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
          {savedAddresses.length > 0 && (
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.address}
                  type="button"
                  onClick={() => selectAddress(addr)}
                  className={`shrink-0 max-w-[200px] truncate rounded-full border px-3 py-1 text-xs transition ${
                    deliveryAddress === addr.address
                      ? 'border-[#0f9b58] bg-[#0f9b58]/10 text-[#0f9b58]'
                      : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {addr.address}
                </button>
              ))}
            </div>
          )}
          <Input
            id="delivery-address"
            className="rounded-xl border-gray-200 focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
            placeholder="e.g. 12 Admiralty Way, Lekki Phase 1"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
          <Input
            className="mt-2 rounded-xl border-gray-200 text-sm focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
            placeholder="Note for the rider (optional) — gate code, landmark…"
            value={addressNote}
            onChange={(e) => setAddressNote(e.target.value)}
          />
        </div>
      )}

      <CartDrawer
        items={cart}
        onUpdateQuantity={updateQuantity}
        onUpdateNotes={updateNotes}
        onRemove={(id) => setCart((prev) => prev.filter((c) => c.id !== id))}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
