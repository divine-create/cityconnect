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
      <div style={{ background: 'var(--cc-surface)', minHeight: '100vh' }}>
        <div className="mx-auto max-w-3xl px-4 py-8">
          <Skeleton className="mb-4 h-8 w-48" />
          <Skeleton className="mb-6 h-48 w-full rounded-2xl" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--cc-surface)', minHeight: '100vh' }}>
      {/* Sub-header */}
      <div style={{ background: 'var(--cc-card)', borderBottom: '1px solid var(--cc-border)' }} className="px-4 py-3">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition"
            style={{ color: 'var(--cc-text-secondary)', background: 'var(--cc-surface)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to CitiEats
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6">

      {/* Restaurant header card */}
      {restaurant && (
        <div className="mb-6 overflow-hidden rounded-2xl cc-card">
          <div
            className="relative flex h-44 items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #fff7ed, #fed7aa)' }}
          >
            <span className="text-7xl drop-shadow-sm">🍔</span>
            <span
              className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm"
              style={{
                background: restaurant.is_open ? '#dcfce7' : '#f1f5f9',
                color: restaurant.is_open ? '#15803d' : '#64748b',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: restaurant.is_open ? '#22c55e' : '#94a3b8' }}
              />
              {restaurant.is_open ? 'Open now' : 'Closed'}
            </span>
          </div>

          <div className="p-5">
            <h1 className="text-xl font-extrabold" style={{ color: 'var(--cc-text)' }}>
              {restaurant.name}
            </h1>
            <p className="text-sm" style={{ color: 'var(--cc-text-secondary)' }}>
              {restaurant.cuisine_type}
            </p>
            <div className="mt-3 flex items-center gap-4">
              {restaurant.avg_rating !== undefined && Number(restaurant.avg_rating) > 0 && (
                <span className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: '#fef3c7', color: '#b45309' }}>
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {Number(restaurant.avg_rating).toFixed(1)}
                </span>
              )}
              {restaurant.prep_time_min !== undefined && (
                <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--cc-text-secondary)' }}>
                  <Clock className="h-3.5 w-3.5" />
                  {restaurant.prep_time_min} min
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Menu */}
      {loadingMenu ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : menu.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl py-16 text-center"
          style={{ background: 'var(--cc-card)', border: '1.5px dashed var(--cc-border)' }}
        >
          <div className="mb-3 text-5xl">🍽️</div>
          <p className="font-semibold text-sm" style={{ color: 'var(--cc-text)' }}>No menu yet</p>
          <p className="mt-1 text-sm" style={{ color: 'var(--cc-text-secondary)' }}>This restaurant hasn&apos;t added any dishes.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map((category) => (
            <div key={category}>
              <h2 className="mb-3 text-base font-bold" style={{ color: 'var(--cc-text)' }}>{category}</h2>
              <div className="space-y-2">
                {menu
                  .filter((item) => item.category === category)
                  .map((item) => {
                    const available = (item.is_available ?? item.isAvailable) !== false;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between rounded-xl p-4 transition cc-card ${available ? 'cc-card-hover' : 'opacity-60'}`}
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
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            <p className="font-semibold text-sm" style={{ color: 'var(--cc-text)' }}>{item.name}</p>
                            {item.is_popular && (
                              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: '#fef3c7', color: '#b45309' }}>🔥 Most ordered</span>
                            )}
                            {item.is_staff_pick && (
                              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: '#ede9fe', color: '#6d28d9' }}>⭐ Staff pick</span>
                            )}
                            {!available && (
                              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: 'var(--cc-surface)', color: 'var(--cc-text-muted)' }}>Sold out</span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs" style={{ color: 'var(--cc-text-secondary)' }}>{item.description}</p>
                          )}
                          <p className="mt-1 text-sm font-bold" style={{ color: 'var(--cc-green)' }}>{formatCurrency(item.price)}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="green"
                          className="shrink-0 rounded-xl active:scale-95"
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
        <div
          className="fixed bottom-6 left-1/2 z-40 w-full max-w-sm -translate-x-1/2 rounded-2xl px-4 py-4 shadow-2xl"
          style={{ background: 'var(--cc-card)', border: '1px solid var(--cc-border)' }}
        >
          <Label htmlFor="delivery-address" className="mb-1.5 block text-sm font-semibold" style={{ color: 'var(--cc-text)' }}>
            Delivery address
          </Label>
          {savedAddresses.length > 0 && (
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.address}
                  type="button"
                  onClick={() => selectAddress(addr)}
                  className="shrink-0 max-w-[200px] truncate rounded-full border px-3 py-1 text-xs font-medium transition"
                  style={{
                    borderColor: deliveryAddress === addr.address ? 'var(--cc-green)' : 'var(--cc-border)',
                    background: deliveryAddress === addr.address ? 'var(--cc-green-light)' : 'var(--cc-surface)',
                    color: deliveryAddress === addr.address ? 'var(--cc-green-dark)' : 'var(--cc-text-secondary)',
                  }}
                >
                  {addr.address}
                </button>
              ))}
            </div>
          )}
          <Input
            id="delivery-address"
            className="rounded-xl"
            style={{ borderColor: 'var(--cc-border)' }}
            placeholder="e.g. 12 Admiralty Way, Lekki Phase 1"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
          <Input
            className="mt-2 rounded-xl text-sm"
            style={{ borderColor: 'var(--cc-border)' }}
            placeholder="Note for rider (optional) — gate code, landmark…"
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
      </div> {/* inner max-w-3xl */}
    </div>
  );
}
