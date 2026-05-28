import { Module } from '@nestjs/common';
import { FoodController } from './food.controller';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule],
  controllers: [FoodController],
  providers: [RestaurantService, MenuService, FoodOrderService, PrismaService],
})
export class FoodModule {}
