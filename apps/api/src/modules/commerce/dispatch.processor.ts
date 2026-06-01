import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { DispatchEventPayload, DISPATCH_SETTLE_COMMERCE_QUEUE } from '../../platform/dispatch-bus';
import { OrderService } from './order.service';

@Processor(DISPATCH_SETTLE_COMMERCE_QUEUE)
export class CommerceDispatchProcessor extends WorkerHost {
  private readonly logger = new Logger(CommerceDispatchProcessor.name);

  constructor(private readonly orderService: OrderService) {
    super();
  }

  async process(job: Job<DispatchEventPayload>): Promise<void> {
    const payload = job.data;

    if (payload.type !== 'DELIVERY_JOB_COMPLETED') return;
    if (payload.source_module !== 'commerce') return;

    try {
      await this.orderService.markOrderDeliveredAndPayMerchant(payload.source_order_id);
      this.logger.log(`Commerce order ${payload.source_order_id} marked delivered and merchant paid`);
    } catch (err) {
      this.logger.error(`Failed to finalise commerce order ${payload.source_order_id}: ${err}`);
      throw err;
    }
  }
}
