import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { DispatchEventPayload, DISPATCH_DELIVERY_QUEUE } from '../../platform/dispatch-bus';
import { JobService } from './job.service';

@Processor(DISPATCH_DELIVERY_QUEUE)
export class DeliveryDispatchProcessor extends WorkerHost {
  private readonly logger = new Logger(DeliveryDispatchProcessor.name);

  constructor(private readonly jobService: JobService) {
    super();
  }

  async process(job: Job<DispatchEventPayload>): Promise<void> {
    const payload = job.data;

    if (payload.type === 'FOOD_ORDER_PLACED') {
      try {
        await this.jobService.createJob({
          source_module: 'food',
          source_order_id: payload.order_id,
          pickup_address: payload.restaurant_address,
          pickup_lat: payload.pickup_lat,
          pickup_lng: payload.pickup_lng,
          dropoff_address: payload.dropoff_address,
          dropoff_lat: 0,
          dropoff_lng: 0,
          customer_id: payload.customer_id,
          customer_phone: payload.customer_phone,
          fee: payload.delivery_fee,
        });
        this.logger.log(`DeliveryJob created for food order ${payload.order_id}`);
      } catch (err) {
        this.logger.error(`Failed to create delivery job for food order ${payload.order_id}: ${err}`);
        throw err;
      }
      return;
    }

    if (payload.type === 'COMMERCE_ORDER_PLACED') {
      try {
        await this.jobService.createJob({
          source_module: 'commerce',
          source_order_id: payload.order_id,
          pickup_address: payload.merchant_address,
          pickup_lat: payload.pickup_lat,
          pickup_lng: payload.pickup_lng,
          dropoff_address: payload.dropoff_address,
          dropoff_lat: 0,
          dropoff_lng: 0,
          customer_id: payload.customer_id,
          customer_phone: payload.customer_phone,
          fee: payload.delivery_fee,
        });
        this.logger.log(`DeliveryJob created for commerce order ${payload.order_id}`);
      } catch (err) {
        this.logger.error(`Failed to create delivery job for commerce order ${payload.order_id}: ${err}`);
        throw err;
      }
    }
  }
}
