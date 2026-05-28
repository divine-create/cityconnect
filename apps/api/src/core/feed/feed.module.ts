import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule } from '@nestjs/config';
import { EventBusModule } from '../../platform/event-bus.module';
import { FeedController } from './feed.controller';
import { FeedGateway } from './feed.gateway';
import { FeedProcessor } from './feed.processor';
import { FeedService } from './feed.service';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'city-feed' }),
    EventBusModule,
    ConfigModule,
  ],
  controllers: [FeedController],
  providers: [FeedService, FeedProcessor, FeedGateway, PrismaService],
  exports: [FeedService, EventBusModule],
})
export class FeedModule {}
