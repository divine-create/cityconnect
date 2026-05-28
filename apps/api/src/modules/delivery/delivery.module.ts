import { Module } from '@nestjs/common';
import { DeliveryController } from './delivery.controller';
import { RiderService } from './rider.service';
import { JobService } from './job.service';
import { PrismaService } from './prisma.service';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [EventBusModule],
  controllers: [DeliveryController],
  providers: [RiderService, JobService, PrismaService],
  exports: [JobService],
})
export class DeliveryModule {}
