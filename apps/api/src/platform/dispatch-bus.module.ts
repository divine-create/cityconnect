import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import {
  DispatchBus,
  DISPATCH_DELIVERY_QUEUE,
  DISPATCH_SETTLE_FOOD_QUEUE,
  DISPATCH_SETTLE_COMMERCE_QUEUE,
} from './dispatch-bus';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: DISPATCH_DELIVERY_QUEUE },
      { name: DISPATCH_SETTLE_FOOD_QUEUE },
      { name: DISPATCH_SETTLE_COMMERCE_QUEUE },
    ),
  ],
  providers: [DispatchBus],
  exports: [DispatchBus],
})
export class DispatchBusModule {}
