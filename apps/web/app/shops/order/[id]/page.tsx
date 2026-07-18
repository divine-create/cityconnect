'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  Clock,
  Truck,
  XCircle,
  MapPin,
  Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { commerceApi, deliveryApi, type DeliveryJob } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const STEPS = [
  { key: 'PENDING', label: 'Order placed', desc: 'Waiting for the store to confirm' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Store accepted your order' },
  { key: 'PREPARING', label: 'Packing', desc: 'Your items are being packed' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for pickup', desc: 'Waiting for a rider' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery', desc: 'On the way to you' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your items!' },
];

function riderLine(job?: DeliveryJob): string | null {
  if (!job) return null;
  switch (job.status) {
    case 'DELIVERED': return 'Delivered by your rider';
    case 'PICKED_UP': return 'Rider has your order — heading to you';
    case 'ASSIGNED': return 'Rider assigned — heading to the store';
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

function OrderTrackingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: order, isLoading } = useQuery({
    queryKey: ['commerceOrder', id],
    queryFn: async () => {
      const orders = await commerceApi.getMyOrders();
      return orders.find((o) => o.id === id);
    },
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
        <h1 className="text-2xl font-bold text-[#1a1a2e]">{order.merchant?.name ?? 'Your order'}</h1>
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
                  {item.product?.name ?? 'Item'}
                  <span className="text-gray-400"> @ {formatCurrency(Number(item.unit_price))}</span>
                </span>
                <span className="text-gray-500">{formatCurrency(Number(item.subtotal))}</span>
              </div>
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
          <div className="flex justify-between font-bold text-[#1a1a2e]">
            <span>Total paid</span>
            <span className="text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</span>
          </div>
        </div>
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

export default function ShopOrderTrackingPage() {
  return (
    <ProtectedRoute>
      <OrderTrackingContent />
    </ProtectedRoute>
  );
}
