import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EventBus } from './event-bus';

@Module({
  imports: [BullModule.registerQueue({ name: 'city-feed' })],
  providers: [EventBus],
  exports: [EventBus],
})
export class EventBusModule {}
