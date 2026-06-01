import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

/**
 * Dispatch queues.
 *
 * Each queue has EXACTLY ONE consumer. BullMQ workers listening on the same
 * queue are competing consumers — a job is delivered to only one of them — so
 * sharing a single queue across the delivery/food/commerce processors would
 * cause events to be silently dropped by whichever worker happened to pick them
 * up but does not handle that type. Routing each concern to its own queue keeps
 * every event reaching its single intended handler.
 */
// NOTE: BullMQ uses ':' as an internal Redis key separator, so queue names must
// not contain colons — use hyphens.
export const DISPATCH_DELIVERY_QUEUE = 'dispatch-delivery';
export const DISPATCH_SETTLE_FOOD_QUEUE = 'dispatch-settle-food';
export const DISPATCH_SETTLE_COMMERCE_QUEUE = 'dispatch-settle-commerce';

const JOB_OPTS = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 2000 },
};

export type DispatchEventPayload =
  | {
      type: 'FOOD_ORDER_PLACED';
      order_id: string;
      restaurant_id: string;
      restaurant_name: string;
      restaurant_address: string;
      pickup_lat: number;
      pickup_lng: number;
      dropoff_address: string;
      customer_id: string;
      customer_phone: string;
      delivery_fee: number;
    }
  | {
      type: 'COMMERCE_ORDER_PLACED';
      order_id: string;
      merchant_id: string;
      merchant_name: string;
      merchant_address: string;
      pickup_lat: number;
      pickup_lng: number;
      dropoff_address: string;
      customer_id: string;
      customer_phone: string;
      delivery_fee: number;
    }
  | {
      type: 'DELIVERY_JOB_COMPLETED';
      source_module: string;
      source_order_id: string;
      rider_user_id: string;
      delivery_fee: number;
    };

@Injectable()
export class DispatchBus {
  constructor(
    @InjectQueue(DISPATCH_DELIVERY_QUEUE) private readonly deliveryQueue: Queue,
    @InjectQueue(DISPATCH_SETTLE_FOOD_QUEUE) private readonly settleFoodQueue: Queue,
    @InjectQueue(DISPATCH_SETTLE_COMMERCE_QUEUE) private readonly settleCommerceQueue: Queue,
  ) {}

  async emit(payload: DispatchEventPayload): Promise<void> {
    const queue = this.queueFor(payload);
    await queue.add(payload.type, payload, JOB_OPTS);
  }

  private queueFor(payload: DispatchEventPayload): Queue {
    switch (payload.type) {
      case 'FOOD_ORDER_PLACED':
      case 'COMMERCE_ORDER_PLACED':
        // Both flow into delivery, whose single processor creates the job.
        return this.deliveryQueue;
      case 'DELIVERY_JOB_COMPLETED':
        // Settlement is routed back to the originating vertical only.
        if (payload.source_module === 'food') return this.settleFoodQueue;
        if (payload.source_module === 'commerce') return this.settleCommerceQueue;
        throw new Error(`Unknown settlement source_module: ${payload.source_module}`);
    }
  }
}
