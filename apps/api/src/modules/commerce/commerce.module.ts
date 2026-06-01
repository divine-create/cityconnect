import { Module } from '@nestjs/common';
import { CommerceController } from './commerce.controller';
import { MerchantService } from './merchant.service';
import { ProductService } from './product.service';
import { OrderService } from './order.service';
import { CommerceDispatchProcessor } from './dispatch.processor';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';
import { DispatchBusModule } from '../../platform/dispatch-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule, DispatchBusModule],
  controllers: [CommerceController],
  providers: [MerchantService, ProductService, OrderService, CommerceDispatchProcessor, PrismaService],
})
export class CommerceModule {}
