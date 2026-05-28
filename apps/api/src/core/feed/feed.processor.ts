import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Prisma } from '@prisma/client';
import { FeedEventPayload } from '../../platform/event-bus';
import { FeedGateway } from './feed.gateway';
import { PrismaService } from './prisma.service';

@Processor('city-feed')
export class FeedProcessor extends WorkerHost {
  private readonly logger = new Logger(FeedProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: FeedGateway,
  ) {
    super();
  }

  async process(job: Job<FeedEventPayload>): Promise<void> {
    const { title, body } = this.transform(job.data);

    const event = await this.prisma.feedEvent.create({
      data: {
        district_id: job.data.district_id,
        type: job.data.type,
        title,
        body,
        payload: job.data as Prisma.InputJsonValue,
      },
    });

    this.gateway.emitToDistrict(job.data.district_id, event);
    this.logger.debug(`Processed ${job.data.type} → district ${job.data.district_id}`);
  }

  private transform(data: FeedEventPayload): { title: string; body: string } {
    switch (data.type) {
      case 'STORE_NOW_OPEN':
        return {
          title: `${data.merchant_name} is now open`,
          body: 'Open for business in your area',
        };
      case 'PRODUCT_BACK_IN_STOCK':
        return {
          title: `${data.product_name} is back in stock`,
          body: `Available now at ${data.merchant_name}`,
        };
      case 'FLASH_SALE_STARTED':
        return {
          title: `${data.discount_pct}% off at ${data.merchant_name}`,
          body: 'Flash sale happening now — limited time',
        };
      case 'RESTAURANT_SPECIAL_TODAY':
        return {
          title: `${data.restaurant_name} special today`,
          body: data.special,
        };
      case 'FAST_DELIVERY_AVAILABLE':
        return {
          title: `${data.restaurant_name} delivering fast`,
          body: `Estimated delivery: ${data.eta_minutes} minutes to your area`,
        };
      case 'DOCTOR_SLOT_AVAILABLE':
        return {
          title: 'Doctor available today',
          body: `${data.specialty} appointment available at ${data.clinic_name}`,
        };
      case 'PHARMACY_NOW_OPEN':
        return {
          title: `${data.pharmacy_name} is now open`,
          body: 'Pharmacy open in your area',
        };
      case 'PROPERTY_LISTED':
        return {
          title: `New ${data.rooms}-bedroom listing`,
          body: `₦${data.rent_amount.toLocaleString()}/month — just listed in your area`,
        };
      case 'EVENT_CREATED':
        return {
          title: data.title,
          body: data.is_free ? `Free entry · ${data.starts_at}` : `Tickets available · ${data.starts_at}`,
        };
      case 'EVENT_SELLING_FAST':
        return {
          title: data.title,
          body: `Only ${data.tickets_left} tickets left — selling fast`,
        };
      case 'AREA_DELIVERY_ACTIVE':
        return {
          title: 'Delivery active in your area',
          body: `Estimated delivery: ${data.eta_minutes} minutes`,
        };
      case 'CITY_NOTICE':
        return { title: data.title, body: data.body };
      case 'POWER_OUTAGE':
        return {
          title: `Power outage reported in ${data.area}`,
          body: data.estimated_restoration
            ? `Expected restoration: ${data.estimated_restoration}`
            : 'No ETA yet',
        };
      case 'ROAD_CLOSURE':
        return {
          title: `Road closure: ${data.road_name}`,
          body: `Reason: ${data.reason}`,
        };
      default:
        return { title: 'City update', body: 'Something new is happening in your area' };
    }
  }
}
