import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { OrganiserService } from './organiser.service';
import { EventService } from './event.service';
import { TicketService } from './ticket.service';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule],
  controllers: [EventsController],
  providers: [OrganiserService, EventService, TicketService, PrismaService],
})
export class EventsModule {}
