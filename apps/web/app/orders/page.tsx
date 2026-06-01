'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Package, Clock, CheckCircle, XCircle, Truck, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { foodApi, commerceApi, deliveryApi, type PlacedFoodOrder, type CommerceOrder, type DeliveryJob } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const STATUS_ICON: Record<string, React.ReactNode> = {
  PENDING:          <Clock className="h-4 w-4 text-orange-500" />,
  CONFIRMED:        <Package className="h-4 w-4 text-blue-500" />,
  PREPARING:        <Package className="h-4 w-4 text-blue-500" />,
  READY:            <Truck className="h-4 w-4 text-blue-500" />,
  READY_FOR_PICKUP: <Truck className="h-4 w-4 text-blue-500" />,
  OUT_FOR_DELIVERY: <Truck className="h-4 w-4 text-indigo-500" />,
  DELIVERED:        <CheckCircle className="h-4 w-4 text-green-500" />,
  CANCELLED:        <XCircle className="h-4 w-4 text-red-500" />,
};

const STATUS_COLOR: Record<string, 'orange' | 'blue' | 'green' | 'red' | 'gray'> = {
  PENDING:          'orange',
  CONFIRMED:        'blue',
  PREPARING:        'blue',
  READY:            'blue',
  READY_FOR_PICKUP: 'blue',
  OUT_FOR_DELIVERY: 'blue',
  DELIVERED:        'green',
  CANCELLED:        'red',
};

const STATUS_LABEL: Record<string, string> = {
  READY_FOR_PICKUP: 'READY',
  OUT_FOR_DELIVERY: 'ON THE WAY',
};

function riderStatusLabel(job: DeliveryJob): string {
  if (job.status === 'DELIVERED') return 'Delivered';
  if (job.status === 'PICKED_UP') return 'Picked up — heading to you';
  if (job.status === 'ASSIGNED') return 'Rider on the way';
  return 'Finding a rider...';
}

function DeliveryBadge({ job, address }: { job?: DeliveryJob; address?: string }) {
  if (!job) return null;
  return (
    <div className="mt-3 rounded-xl border border-[#0f9b58]/15 bg-[#0f9b58]/5 px-3 py-2.5 text-sm">
      <div className="flex items-center gap-2 text-gray-600">
        <Truck className="h-4 w-4 shrink-0 text-[#0f9b58]" />
        <span className="font-semibold text-[#1a1a2e]">{riderStatusLabel(job)}</span>
      </div>
      {address && <p className="mt-0.5 truncate text-xs text-gray-400">{address}</p>}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
    </div>
  );
}

function EmptyOrders() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-16 text-center">
      <div className="mb-3 text-5xl">📦</div>
      <p className="font-medium text-gray-900">No orders yet</p>
      <p className="mt-1 text-sm text-gray-500">Your orders will show up here once you place one</p>
    </div>
  );
}

function OrdersContent() {
  const router = useRouter();

  const { data: foodOrders = [], isLoading: loadingFood } = useQuery({
    queryKey: ['myFoodOrders'],
    queryFn: foodApi.getMyOrders,
    refetchInterval: 15000,
  });

  const { data: shopOrders = [], isLoading: loadingShop } = useQuery({
    queryKey: ['myShopOrders'],
    queryFn: commerceApi.getMyOrders,
    refetchInterval: 15000,
  });

  const { data: deliveryJobs = [] } = useQuery({
    queryKey: ['myDeliveryJobs'],
    queryFn: deliveryApi.getCustomerJobs,
    refetchInterval: 15000,
  });

  const jobByOrderId = new Map(deliveryJobs.map((j) => [j.source_order_id, j]));

  const renderFoodOrder = (order: PlacedFoodOrder) => {
    const job = jobByOrderId.get(order.id);
    return (
      <Link
        key={order.id}
        href={`/food/order/${order.id}`}
        className="block rounded-2xl border bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
            <div className="flex items-center gap-1.5">
              {STATUS_ICON[order.status]}
              <Badge variant={STATUS_COLOR[order.status] ?? 'gray'}>{STATUS_LABEL[order.status] ?? order.status}</Badge>
            </div>
          </div>
          <p className="text-sm font-semibold text-[#1a1a2e]">{order.restaurant?.name ?? 'Restaurant'}</p>
          <p className="mt-1 text-sm text-gray-500">
            {order.items.map((i) => `${i.menu_item?.name ?? 'Item'} ×${i.quantity}`).join(', ')}
          </p>
          <div className="mt-3 flex items-center justify-between border-t pt-3">
            <p className="font-bold text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</p>
            <p className="text-xs text-gray-400">{formatDateTime(order.created_at)}</p>
          </div>
          <DeliveryBadge job={job} address={order.delivery_address} />
          <div className="mt-2 flex items-center justify-end gap-0.5 text-xs font-medium text-[#0f9b58]">
            Track order <ChevronRight className="h-3.5 w-3.5" />
          </div>
      </Link>
    );
  };

  const renderShopOrder = (order: CommerceOrder) => {
    const job = jobByOrderId.get(order.id);
    return (
      <div key={order.id} className="rounded-2xl border bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</span>
            <div className="flex items-center gap-1.5">
              {STATUS_ICON[order.status]}
              <Badge variant={STATUS_COLOR[order.status] ?? 'gray'}>{order.status}</Badge>
            </div>
          </div>
          <p className="text-sm font-semibold text-[#1a1a2e]">{order.merchant?.name ?? 'Shop'}</p>
          <p className="mt-1 text-sm text-gray-500">
            {order.items.map((i) => `${i.product?.name ?? 'Item'} ×${i.quantity}`).join(', ')}
          </p>
          <div className="mt-3 flex items-center justify-between border-t pt-3">
            <p className="font-bold text-[#0f9b58]">{formatCurrency(Number(order.total_amount))}</p>
            <p className="text-xs text-gray-400">{formatDateTime(order.created_at)}</p>
          </div>
          <DeliveryBadge job={job} address={order.delivery_address} />
      </div>
    );
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-[#0f9b58]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">My Orders</h1>

      <Tabs defaultValue="food">
        <TabsList className="mb-4">
          <TabsTrigger value="food">
            Food {foodOrders.length > 0 && `(${foodOrders.length})`}
          </TabsTrigger>
          <TabsTrigger value="shops">
            Shops {shopOrders.length > 0 && `(${shopOrders.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="food">
          {loadingFood ? <OrdersSkeleton /> :
           foodOrders.length === 0 ? <EmptyOrders /> :
           <div className="space-y-4">{foodOrders.map(renderFoodOrder)}</div>}
        </TabsContent>

        <TabsContent value="shops">
          {loadingShop ? <OrdersSkeleton /> :
           shopOrders.length === 0 ? <EmptyOrders /> :
           <div className="space-y-4">{shopOrders.map(renderShopOrder)}</div>}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
