import { Module } from '@nestjs/common';
import { FoodController } from './food.controller';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
import { MenuCategoryService } from './menu-category.service';
import { AnalyticsService } from './analytics.service';
import { PromoService } from './promo.service';
import { AnnouncementService } from './announcement.service';
import { FoodDispatchProcessor } from './dispatch.processor';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';
import { DispatchBusModule } from '../../platform/dispatch-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule, DispatchBusModule],
  controllers: [FoodController],
  providers: [
    RestaurantService,
    MenuService,
    FoodOrderService,
    MenuCategoryService,
    AnalyticsService,
    PromoService,
    AnnouncementService,
    FoodDispatchProcessor,
    PrismaService,
  ],
  exports: [FoodOrderService],
})
export class FoodModule {}
