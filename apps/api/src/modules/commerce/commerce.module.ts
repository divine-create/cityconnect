import { Module } from '@nestjs/common';
import { CommerceController } from './commerce.controller';
import { MerchantService } from './merchant.service';
import { ProductService } from './product.service';
import { OrderService } from './order.service';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule],
  controllers: [CommerceController],
  providers: [MerchantService, ProductService, OrderService, PrismaService],
})
export class CommerceModule {}
