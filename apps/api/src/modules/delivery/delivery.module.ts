import { Module } from '@nestjs/common';
import { DeliveryController } from './delivery.controller';
import { RiderService } from './rider.service';
import { JobService } from './job.service';
import { DeliveryDispatchProcessor } from './dispatch.processor';
import { PrismaService } from './prisma.service';
import { EventBusModule } from '../../platform/event-bus.module';
import { DispatchBusModule } from '../../platform/dispatch-bus.module';
import { PaymentsModule } from '../../core/payments/payments.module';

@Module({
  imports: [EventBusModule, DispatchBusModule, PaymentsModule],
  controllers: [DeliveryController],
  providers: [RiderService, JobService, DeliveryDispatchProcessor, PrismaService],
  exports: [JobService],
})
export class DeliveryModule {}
