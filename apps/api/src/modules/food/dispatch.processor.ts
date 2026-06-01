import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { DispatchEventPayload, DISPATCH_SETTLE_FOOD_QUEUE } from '../../platform/dispatch-bus';
import { FoodOrderService } from './food-order.service';

@Processor(DISPATCH_SETTLE_FOOD_QUEUE)
export class FoodDispatchProcessor extends WorkerHost {
  private readonly logger = new Logger(FoodDispatchProcessor.name);

  constructor(private readonly foodOrderService: FoodOrderService) {
    super();
  }

  async process(job: Job<DispatchEventPayload>): Promise<void> {
    const payload = job.data;

    if (payload.type !== 'DELIVERY_JOB_COMPLETED') return;
    if (payload.source_module !== 'food') return;

    try {
      await this.foodOrderService.markOrderDeliveredAndPayRestaurant(payload.source_order_id);
      this.logger.log(`Food order ${payload.source_order_id} marked delivered and restaurant paid`);
    } catch (err) {
      this.logger.error(`Failed to finalise food order ${payload.source_order_id}: ${err}`);
      throw err;
    }
  }
}
