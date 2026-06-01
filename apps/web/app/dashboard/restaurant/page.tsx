'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ShoppingBag,
  Clock,
  DollarSign,
  Plus,
  Check,
  X,
  ChefHat,
  Bell,
  Trash2,
  Power,
  PauseCircle,
  PlayCircle,
  Pencil,
  ChevronUp,
  ChevronDown,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { BusinessGuard } from '@/components/BusinessGuard';
import { restaurantApi, type MenuItem, type PlacedFoodOrder } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const STATUS_COLOR: Record<string, 'orange' | 'blue' | 'green' | 'gray' | 'red'> = {
  PENDING: 'orange',
  CONFIRMED: 'blue',
  PREPARING: 'blue',
  READY_FOR_PICKUP: 'green',
  OUT_FOR_DELIVERY: 'green',
  DELIVERED: 'green',
  CANCELLED: 'red',
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'New',
  CONFIRMED: 'Accepted',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for pickup',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

// What the "advance" button does for an in-progress order.
const NEXT_STEP: Record<string, { next: string; label: string }> = {
  CONFIRMED: { next: 'PREPARING', label: 'Start preparing' },
  PREPARING: { next: 'READY_FOR_PICKUP', label: 'Mark ready' },
};

const isActive = (s: string) =>
  !['DELIVERED', 'CANCELLED', 'OUT_FOR_DELIVERY'].includes(s);

function StoreControls() {
  const queryClient = useQueryClient();
  const [prepDraft, setPrepDraft] = useState<string | null>(null);

  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['myRestaurant'],
    queryFn: restaurantApi.getMyRestaurant,
    refetchInterval: 30000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['myRestaurant'] });

  const toggleOpen = useMutation({
    mutationFn: (is_open: boolean) => restaurantApi.updateRestaurant({ is_open }),
    onSuccess: (_d, is_open) => {
      refresh();
      toast.success(is_open ? 'Store is now open' : 'Store closed');
    },
    onError: () => toast.error('Could not update store'),
  });

  const savePrep = useMutation({
    mutationFn: (prep_time_min: number) => restaurantApi.updateRestaurant({ prep_time_min }),
    onSuccess: () => {
      refresh();
      setPrepDraft(null);
      toast.success('Prep time updated');
    },
    onError: () => toast.error('Could not update prep time'),
  });

  const pause = useMutation({
    mutationFn: (minutes: number) => restaurantApi.pauseOrders(minutes),
    onSuccess: () => {
      refresh();
      toast.success('New orders paused');
    },
    onError: () => toast.error('Could not pause orders'),
  });

  const resume = useMutation({
    mutationFn: restaurantApi.resumeOrders,
    onSuccess: () => {
      refresh();
      toast.success('Now accepting orders');
    },
    onError: () => toast.error('Could not resume orders'),
  });

  if (isLoading || !restaurant) {
    return <Skeleton className="h-28 w-full rounded-2xl" />;
  }

  const pausedUntil = restaurant.paused_until ? new Date(restaurant.paused_until) : null;
  const isPaused = !!pausedUntil && pausedUntil > new Date();

  return (
    <Card className="border-gray-100">
      <CardContent className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Open / closed */}
        <div className="flex items-center gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${restaurant.is_open ? 'bg-emerald-50 text-[#0f9b58]' : 'bg-gray-100 text-gray-400'}`}>
            <Power className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-[#1a1a2e]">{restaurant.is_open ? 'Open' : 'Closed'}</p>
            <p className="text-xs text-gray-500">
              {restaurant.is_open ? 'Customers can order' : 'Hidden from customers'}
            </p>
          </div>
          <Button
            size="sm"
            variant={restaurant.is_open ? 'outline' : 'green'}
            className="ml-1 rounded-xl"
            disabled={toggleOpen.isPending}
            onClick={() => toggleOpen.mutate(!restaurant.is_open)}
          >
            {restaurant.is_open ? 'Close' : 'Open'}
          </Button>
        </div>

        {/* Prep time */}
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-400" />
          {prepDraft === null ? (
            <>
              <span className="text-sm text-gray-700">
                Prep time: <span className="font-semibold">{restaurant.prep_time_min ?? 20} min</span>
              </span>
              <button
                className="text-gray-400 transition-colors hover:text-[#0f9b58]"
                onClick={() => setPrepDraft(String(restaurant.prep_time_min ?? 20))}
                aria-label="Edit prep time"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                value={prepDraft}
                onChange={(e) => setPrepDraft(e.target.value)}
                className="h-8 w-20 rounded-lg"
              />
              <Button
                size="sm"
                variant="green"
                className="h-8 rounded-lg"
                disabled={savePrep.isPending || !prepDraft}
                onClick={() => savePrep.mutate(Math.max(1, Number(prepDraft)))}
              >
                Save
              </Button>
              <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => setPrepDraft(null)}>
                Cancel
              </Button>
            </div>
          )}
        </div>

        {/* Pause / resume */}
        <div className="flex items-center gap-2">
          {isPaused ? (
            <>
              <Badge variant="orange" className="gap-1">
                <PauseCircle className="h-3.5 w-3.5" />
                Paused until {pausedUntil!.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
              </Badge>
              <Button size="sm" variant="green" className="rounded-xl" disabled={resume.isPending} onClick={() => resume.mutate()}>
                <PlayCircle className="mr-1 h-4 w-4" />
                Resume
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500">Pause new orders:</span>
              {[15, 30, 60].map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg px-2.5"
                  disabled={pause.isPending}
                  onClick={() => pause.mutate(m)}
                >
                  {m}m
                </Button>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function OrdersBoard() {
  const queryClient = useQueryClient();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [muted, setMuted] = useState(false);
  const prevPendingRef = useRef<number | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['restaurantOrders'],
    queryFn: () => restaurantApi.getMyOrders(),
    refetchInterval: 10000,
  });

  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  // Audio + visual alert when a new order arrives.
  useEffect(() => {
    const prev = prevPendingRef.current;
    if (prev !== null && pendingCount > prev && !muted) {
      try {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        osc.onended = () => ctx.close();
      } catch {
        /* audio blocked — visual badge still updates */
      }
      toast.success('🔔 New order received!');
    }
    prevPendingRef.current = pendingCount;
  }, [pendingCount, muted]);

  const advance = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      restaurantApi.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurantOrders'] });
      toast.success('Order updated');
    },
    onError: () => toast.error('Failed to update order'),
  });

  const reject = useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason: string }) =>
      restaurantApi.rejectOrder(orderId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurantOrders'] });
      setRejecting(null);
      setReason('');
      toast.success('Order rejected — customer refunded');
    },
    onError: () => toast.error('Failed to reject order'),
  });

  const pending = orders.filter((o) => o.status === 'PENDING');
  const inProgress = orders.filter((o) => isActive(o.status) && o.status !== 'PENDING');
  const past = orders.filter((o) => !isActive(o.status));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
        <div className="mb-3 text-5xl">🍽️</div>
        <p className="font-semibold text-[#1a1a2e]">No orders yet</p>
        <p className="mt-1 text-sm text-gray-500">New orders appear here in real time.</p>
      </div>
    );
  }

  const renderOrder = (order: PlacedFoodOrder) => {
    const step = NEXT_STEP[order.status];
    return (
      <Card
        key={order.id}
        className={`border-gray-100 transition-shadow hover:shadow-md ${order.status === 'PENDING' ? 'border-amber-300 bg-amber-50/60' : ''}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
                <Badge variant={STATUS_COLOR[order.status] ?? 'gray'}>{STATUS_LABEL[order.status] ?? order.status}</Badge>
              </div>
              <ul className="space-y-0.5 text-sm text-gray-700">
                {order.items.map((i) => (
                  <li key={i.id}>
                    {i.menu_item?.name ?? 'Item'} <span className="text-gray-400">×{i.quantity}</span>
                    {i.notes && <span className="text-xs italic text-amber-700"> — {i.notes}</span>}
                  </li>
                ))}
              </ul>
              {order.notes && (
                <p className="mt-1.5 rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-800">📝 {order.notes}</p>
              )}
              <p className="mt-1.5 text-base font-bold text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</p>
              {order.delivery_address && (
                <p className="mt-0.5 truncate text-xs text-gray-500">To: {order.delivery_address}</p>
              )}
              {order.cancel_reason && (
                <p className="mt-0.5 text-xs text-red-500">Reason: {order.cancel_reason}</p>
              )}
              <p className="mt-0.5 text-xs text-gray-400">{formatDateTime(order.created_at)}</p>
            </div>

            <div className="flex shrink-0 flex-col gap-2">
              {order.status === 'PENDING' && (
                <>
                  <Button
                    size="sm"
                    variant="green"
                    className="rounded-xl"
                    disabled={advance.isPending}
                    onClick={() => advance.mutate({ orderId: order.id, status: 'CONFIRMED' })}
                  >
                    <Check className="mr-1 h-4 w-4" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-red-600 hover:bg-red-50"
                    onClick={() => { setRejecting(order.id); setReason(''); }}
                  >
                    <X className="mr-1 h-4 w-4" />
                    Reject
                  </Button>
                </>
              )}
              {step && (
                <Button
                  size="sm"
                  variant="green"
                  className="rounded-xl"
                  disabled={advance.isPending}
                  onClick={() => advance.mutate({ orderId: order.id, status: step.next })}
                >
                  {order.status === 'CONFIRMED' ? <ChefHat className="mr-1 h-4 w-4" /> : <Bell className="mr-1 h-4 w-4" />}
                  {step.label}
                </Button>
              )}
              {order.status === 'READY_FOR_PICKUP' && (
                <span className="text-center text-xs text-gray-500">Awaiting rider</span>
              )}
            </div>
          </div>

          {/* Inline reject reason */}
          {rejecting === order.id && (
            <div className="mt-3 flex flex-col gap-2 rounded-xl border border-red-100 bg-red-50/60 p-3 sm:flex-row sm:items-center">
              <Input
                autoFocus
                placeholder="Reason (e.g. out of ingredients)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-9 flex-1 rounded-lg bg-white"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="h-9 rounded-lg bg-red-600 text-white hover:bg-red-700"
                  disabled={reject.isPending || !reason.trim()}
                  onClick={() => reject.mutate({ orderId: order.id, reason: reason.trim() })}
                >
                  Confirm reject
                </Button>
                <Button size="sm" variant="outline" className="h-9 rounded-lg" onClick={() => setRejecting(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => setMuted((m) => !m)}
          className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-50"
          title={muted ? 'Sound off' : 'Sound on'}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      </div>
      {pending.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-amber-700">New — action needed ({pending.length})</h3>
          <div className="space-y-3">{pending.map(renderOrder)}</div>
        </section>
      )}
      {inProgress.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-[#1a1a2e]">In progress ({inProgress.length})</h3>
          <div className="space-y-3">{inProgress.map(renderOrder)}</div>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-gray-400">Past</h3>
          <div className="space-y-3">{past.map(renderOrder)}</div>
        </section>
      )}
    </div>
  );
}

function MenuManager() {
  const queryClient = useQueryClient();
  const [newItem, setNewItem] = useState({ name: '', price: '', category: '', description: '', image_url: '' });
  const [editing, setEditing] = useState<{ id: string; price: string } | null>(null);

  const { data: menu = [], isLoading } = useQuery({
    queryKey: ['restaurantMenu'],
    queryFn: restaurantApi.getMyMenu,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['restaurantMenu'] });

  const addItem = useMutation({
    mutationFn: () =>
      restaurantApi.addMenuItem({
        name: newItem.name,
        price: Number(newItem.price),
        category: newItem.category,
        description: newItem.description || undefined,
        image_url: newItem.image_url || undefined,
      }),
    onSuccess: () => {
      toast.success('Menu item added');
      setNewItem({ name: '', price: '', category: '', description: '', image_url: '' });
      invalidate();
    },
    onError: () => toast.error('Failed to add item'),
  });

  const staffPick = useMutation({
    mutationFn: ({ id, is_staff_pick }: { id: string; is_staff_pick: boolean }) =>
      restaurantApi.updateMenuItem(id, { is_staff_pick }),
    onSuccess: () => invalidate(),
    onError: () => toast.error('Failed to update item'),
  });

  // Move an item up/down by swapping with its neighbour, then persist the order.
  const reorder = useMutation({
    mutationFn: (ids: string[]) => restaurantApi.reorderMenu(ids),
    onSuccess: () => invalidate(),
    onError: () => toast.error('Failed to reorder'),
  });

  const move = (index: number, dir: -1 | 1) => {
    const ids = menu.map((m) => m.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder.mutate(ids);
  };

  const toggle = useMutation({
    mutationFn: ({ id, is_available }: { id: string; is_available: boolean }) =>
      restaurantApi.toggleMenuItem(id, is_available),
    onSuccess: (_d, v) => {
      invalidate();
      toast.success(v.is_available ? 'Item available' : "Item 86'd (hidden)");
    },
    onError: () => toast.error('Failed to update item'),
  });

  const savePrice = useMutation({
    mutationFn: ({ id, price }: { id: string; price: number }) =>
      restaurantApi.updateMenuItem(id, { price }),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      toast.success('Price updated');
    },
    onError: () => toast.error('Failed to update price'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => restaurantApi.deleteMenuItem(id),
    onSuccess: () => {
      invalidate();
      toast.success('Item removed');
    },
    onError: () => toast.error('Failed to remove item'),
  });

  const available = (m: MenuItem) => (m.is_available ?? m.isAvailable) !== false;

  return (
    <div className="space-y-6">
      {/* Add item */}
      <Card className="border-gray-100">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#1a1a2e]">Add menu item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="item-name" className="text-gray-700">Name</Label>
              <Input id="item-name" placeholder="Jollof Rice" value={newItem.name} onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-price" className="text-gray-700">Price (₦)</Label>
              <Input id="item-price" type="number" placeholder="2500" value={newItem.price} onChange={(e) => setNewItem((p) => ({ ...p, price: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-category" className="text-gray-700">Category</Label>
              <Input id="item-category" placeholder="Main" value={newItem.category} onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-desc" className="text-gray-700">Description (optional)</Label>
              <Input id="item-desc" placeholder="Served with fried plantain" value={newItem.description} onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="item-image" className="text-gray-700">Photo URL (optional)</Label>
              <Input id="item-image" placeholder="https://…/jollof.jpg" value={newItem.image_url} onChange={(e) => setNewItem((p) => ({ ...p, image_url: e.target.value }))} />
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

      {/* Existing menu */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
        </div>
      ) : menu.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-12 text-center text-sm text-gray-500">
          No items yet. Add your first dish above.
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-gray-400">Use the arrows to set the order customers see.</p>
          {menu.map((item, index) => (
            <Card key={item.id} className={`border-gray-100 ${!available(item) ? 'opacity-60' : ''}`}>
              <CardContent className="flex items-center gap-3 p-4">
                {/* Reorder */}
                <div className="flex flex-col">
                  <button className="text-gray-300 hover:text-[#0f9b58] disabled:opacity-30" disabled={index === 0 || reorder.isPending} onClick={() => move(index, -1)} aria-label="Move up">
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button className="text-gray-300 hover:text-[#0f9b58] disabled:opacity-30" disabled={index === menu.length - 1 || reorder.isPending} onClick={() => move(index, 1)} aria-label="Move down">
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt={item.name} className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate font-medium text-[#1a1a2e]">{item.name}</p>
                    {item.category && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">{item.category}</span>}
                    {item.is_staff_pick && <span className="rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700">⭐ Staff pick</span>}
                  </div>
                  {item.description && <p className="truncate text-xs text-gray-500">{item.description}</p>}
                </div>

                {/* Price (inline edit) */}
                {editing?.id === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      value={editing.price}
                      onChange={(e) => setEditing({ id: item.id, price: e.target.value })}
                      className="h-8 w-24 rounded-lg"
                    />
                    <Button size="sm" variant="green" className="h-8 rounded-lg" disabled={savePrice.isPending} onClick={() => savePrice.mutate({ id: item.id, price: Number(editing.price) })}>
                      Save
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => setEditing(null)}>
                      ✕
                    </Button>
                  </div>
                ) : (
                  <button
                    className="flex items-center gap-1 text-sm font-semibold text-[#0f9b58] hover:underline"
                    onClick={() => setEditing({ id: item.id, price: String(item.price) })}
                  >
                    {formatCurrency(Number(item.price))}
                    <Pencil className="h-3 w-3 text-gray-400" />
                  </button>
                )}

                {/* Staff pick toggle */}
                <button
                  className={`shrink-0 transition-colors ${item.is_staff_pick ? 'text-purple-500' : 'text-gray-300 hover:text-purple-400'}`}
                  disabled={staffPick.isPending}
                  onClick={() => staffPick.mutate({ id: item.id, is_staff_pick: !item.is_staff_pick })}
                  aria-label="Toggle staff pick"
                  title="Staff pick"
                >
                  <Star className={`h-4 w-4 ${item.is_staff_pick ? 'fill-purple-400' : ''}`} />
                </button>

                {/* 86 toggle */}
                <Button
                  size="sm"
                  variant={available(item) ? 'outline' : 'green'}
                  className="h-8 shrink-0 rounded-lg"
                  disabled={toggle.isPending}
                  onClick={() => toggle.mutate({ id: item.id, is_available: !available(item) })}
                >
                  {available(item) ? '86 it' : 'Restore'}
                </Button>

                {/* Delete */}
                <button
                  className="shrink-0 text-gray-300 transition-colors hover:text-red-500"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(item.id)}
                  aria-label="Delete item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function RestaurantDashboardContent() {
  const { data: orders = [] } = useQuery({
    queryKey: ['restaurantOrders'],
    queryFn: () => restaurantApi.getMyOrders(),
    refetchInterval: 10000,
  });

  const pending = orders.filter((o) => o.status === 'PENDING').length;
  const todayOrders = orders.filter(
    (o) => new Date(o.created_at).toDateString() === new Date().toDateString(),
  );
  const todayRevenue = todayOrders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  const stats = [
    { label: 'Pending orders', value: pending, icon: Clock, tint: 'bg-amber-50 text-amber-600' },
    { label: "Today's orders", value: todayOrders.length, icon: ShoppingBag, tint: 'bg-blue-50 text-blue-600' },
    { label: "Today's revenue", value: formatCurrency(todayRevenue), icon: DollarSign, tint: 'bg-emerald-50 text-[#0f9b58]' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Restaurant Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage incoming orders, your menu and store status</p>
      </div>

      <StoreControls />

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
          <OrdersBoard />
        </TabsContent>

        <TabsContent value="menu">
          <MenuManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/restaurant', label: 'Orders & Menu' }];

export default function RestaurantDashboardPage() {
  return (
    <ProtectedRoute>
      <BusinessGuard role="restaurant">
        <DashboardLayout title="Restaurant" navItems={navItems}>
          <RestaurantDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
