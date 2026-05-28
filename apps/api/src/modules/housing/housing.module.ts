import { Module } from '@nestjs/common';
import { HousingController } from './housing.controller';
import { LandlordService } from './landlord.service';
import { PropertyService } from './property.service';
import { EnquiryService } from './enquiry.service';
import { RentService } from './rent.service';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule],
  controllers: [HousingController],
  providers: [LandlordService, PropertyService, EnquiryService, RentService, PrismaService],
})
export class HousingModule {}
