'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Check,
  Clock,
  Truck,
  XCircle,
  Star,
  MapPin,
  Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { foodApi, deliveryApi, type DeliveryJob } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { isOrderRated, markOrderRated } from '@/lib/userPrefs';

const STEPS = [
  { key: 'PENDING', label: 'Order placed', desc: 'Waiting for the restaurant to confirm' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Restaurant accepted your order' },
  { key: 'PREPARING', label: 'Preparing', desc: 'Your food is being cooked' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for pickup', desc: 'Waiting for a rider' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery', desc: 'On the way to you' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your meal!' },
];

function riderLine(job?: DeliveryJob): string | null {
  if (!job) return null;
  switch (job.status) {
    case 'DELIVERED': return 'Delivered by your rider';
    case 'PICKED_UP': return 'Rider has your order — heading to you';
    case 'ASSIGNED': return 'Rider assigned — heading to the restaurant';
    default: return 'Finding a nearby rider…';
  }
}

function StatusTimeline({ status }: { status: string }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
        <XCircle className="h-5 w-5 shrink-0 text-red-500" />
        <div>
          <p className="font-semibold text-red-700">Order cancelled</p>
          <p className="text-sm text-red-500">If you were charged, the amount is refunded to your wallet.</p>
        </div>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((s) => s.key === status);

  return (
    <ol className="relative space-y-0">
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        const isLast = i === STEPS.length - 1;
        return (
          <li key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  done
                    ? 'border-[#0f9b58] bg-[#0f9b58] text-white'
                    : active
                    ? 'border-[#0f9b58] bg-white text-[#0f9b58]'
                    : 'border-gray-200 bg-white text-gray-300'
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : active ? <Clock className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              </span>
              {!isLast && <span className={`w-0.5 flex-1 ${done ? 'bg-[#0f9b58]' : 'bg-gray-200'}`} style={{ minHeight: 28 }} />}
            </div>
            <div className={`pb-6 ${active ? '' : 'opacity-80'}`}>
              <p className={`text-sm font-semibold ${done || active ? 'text-[#1a1a2e]' : 'text-gray-400'}`}>{step.label}</p>
              <p className="text-xs text-gray-500">{step.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StarRow({ value, onChange, size = 'h-8 w-8' }: { value: number; onChange: (n: number) => void; size?: string }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="transition active:scale-90"
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >
          <Star className={`${size} ${(hover || value) >= n ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
        </button>
      ))}
    </div>
  );
}

function RatingCard({ orderId }: { orderId: string }) {
  const queryClient = useQueryClient();
  const [rated, setRated] = useState(false);
  const [stars, setStars] = useState(0);
  const [deliveryStars, setDeliveryStars] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRated(isOrderRated(orderId));
  }, [orderId]);

  if (rated) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-center">
        <p className="text-sm font-medium text-green-700">Thanks for rating this order! ⭐</p>
      </div>
    );
  }

  const submit = async () => {
    if (stars < 1) {
      toast.error('Please rate the food');
      return;
    }
    setSubmitting(true);
    try {
      await foodApi.rateOrder(orderId, stars, deliveryStars || undefined, comment.trim() || undefined);
      markOrderRated(orderId);
      setRated(true);
      toast.success('Rating submitted — thank you!');
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
    } catch {
      // The API rejects a second rating; treat that as already-done rather than an error.
      markOrderRated(orderId);
      setRated(true);
      toast('You already rated this order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <p className="mb-1 font-semibold text-[#1a1a2e]">How was your order?</p>
      <p className="mb-3 text-sm text-gray-500">Your rating helps other residents.</p>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Food quality</p>
      <div className="mb-3">
        <StarRow value={stars} onChange={setStars} />
      </div>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Delivery experience (optional)</p>
      <div className="mb-3">
        <StarRow value={deliveryStars} onChange={setDeliveryStars} size="h-7 w-7" />
      </div>
      <textarea
        className="mb-3 w-full resize-none rounded-xl border border-gray-200 p-3 text-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
        rows={2}
        placeholder="Add a comment (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button variant="green" className="w-full rounded-xl" onClick={submit} disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit rating'}
      </Button>
    </div>
  );
}

function OrderTrackingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: order, isLoading } = useQuery({
    queryKey: ['foodOrder', id],
    queryFn: () => foodApi.getMyOrder(id),
    refetchInterval: 10000,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ['myDeliveryJobs'],
    queryFn: deliveryApi.getCustomerJobs,
    refetchInterval: 10000,
  });

  const job = jobs.find((j) => j.source_order_id === id);
  const rider = riderLine(job);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-40" />
        <Skeleton className="mb-4 h-48 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mb-3 text-5xl">🔍</div>
        <p className="font-medium text-gray-900">Order not found</p>
        <p className="mt-1 text-sm text-gray-500">It may belong to another account.</p>
        <Button variant="green" className="mt-6 rounded-xl" onClick={() => router.push('/orders')}>
          Back to orders
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <button
        onClick={() => router.push('/orders')}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-[#0f9b58]"
      >
        <ArrowLeft className="h-4 w-4" />
        My orders
      </button>

      <div className="mb-2 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">{order.restaurant?.name ?? 'Your order'}</h1>
        <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
      </div>
      <p className="mb-6 text-sm text-gray-500">Placed {formatDateTime(order.created_at)}</p>

      {/* Live tracking */}
      <div className="mb-6 rounded-2xl border bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-[#1a1a2e]">Order status</h2>
          {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#0f9b58]" />
              Live
            </span>
          )}
        </div>
        <StatusTimeline status={order.status} />
        {rider && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#0f9b58]/15 bg-[#0f9b58]/5 px-3 py-2.5 text-sm">
            <Truck className="h-4 w-4 shrink-0 text-[#0f9b58]" />
            <span className="font-medium text-[#1a1a2e]">{rider}</span>
          </div>
        )}
      </div>

      {/* Rating (after delivery) */}
      {order.status === 'DELIVERED' && (
        <div className="mb-6">
          <RatingCard orderId={order.id} />
        </div>
      )}

      {/* Delivery address */}
      {order.delivery_address && (
        <div className="mb-6 flex items-start gap-2 rounded-2xl border bg-white p-4 shadow-sm">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Delivering to</p>
            <p className="text-sm text-gray-700">{order.delivery_address}</p>
          </div>
        </div>
      )}

      {/* Items + totals */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold text-[#1a1a2e]">Receipt</h2>
        <div className="space-y-2.5">
          {order.items.map((item) => (
            <div key={item.id} className="text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">
                  <span className="font-medium text-[#1a1a2e]">{item.quantity}×</span>{' '}
                  {item.menu_item?.name ?? 'Item'}
                  <span className="text-gray-400"> @ {formatCurrency(Number(item.unit_price))}</span>
                </span>
                <span className="text-gray-500">{formatCurrency(Number(item.subtotal))}</span>
              </div>
              {item.notes && <p className="text-xs italic text-gray-400">↳ {item.notes}</p>}
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5 border-t pt-3 text-sm">
          {(() => {
            const itemsTotal = order.items.reduce((s, i) => s + Number(i.subtotal), 0);
            return (
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>{formatCurrency(itemsTotal)}</span>
              </div>
            );
          })()}
          {Number(order.delivery_fee) > 0 && (
            <div className="flex justify-between text-gray-500">
              <span>Delivery fee</span>
              <span>{formatCurrency(Number(order.delivery_fee))}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-[#1a1a2e]">
            <span>Total paid</span>
            <span className="text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</span>
          </div>
        </div>
        {order.notes && (
          <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">📝 {order.notes}</p>
        )}
      </div>

      {order.status === 'OUT_FOR_DELIVERY' && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-sm font-medium text-gray-500">
          <Phone className="h-4 w-4" />
          Your rider will call on arrival
        </div>
      )}
    </div>
  );
}

export default function FoodOrderTrackingPage() {
  return (
    <ProtectedRoute>
      <OrderTrackingContent />
    </ProtectedRoute>
  );
}
