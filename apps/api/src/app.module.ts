import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { AppController } from './app.controller';
import { AuthModule } from './core/auth/auth.module';
import { FeedModule } from './core/feed/feed.module';
import { PaymentsModule } from './core/payments/payments.module';
import { CommerceModule } from './modules/commerce/commerce.module';
import { FoodModule } from './modules/food/food.module';
import { HealthModule } from './modules/health/health.module';
import { HousingModule } from './modules/housing/housing.module';
import { EventsModule } from './modules/events/events.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env.local', '.env'],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.get<string>('REDIS_URL') ?? 'redis://localhost:6379',
          lazyConnect: true,
          enableOfflineQueue: false,
        },
      }),
    }),
    AuthModule,
    PaymentsModule,
    FeedModule,
    CommerceModule,
    FoodModule,
    HealthModule,
    HousingModule,
    EventsModule,
    DeliveryModule,
    AdminModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
