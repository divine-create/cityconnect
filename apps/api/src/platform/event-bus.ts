import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

export type FeedEventPayload =
  | { type: 'STORE_NOW_OPEN'; merchant_id: string; merchant_name: string; district_id: string }
  | { type: 'PRODUCT_BACK_IN_STOCK'; product_id: string; product_name: string; merchant_name: string; district_id: string }
  | { type: 'FLASH_SALE_STARTED'; merchant_id: string; merchant_name: string; discount_pct: number; district_id: string }
  | { type: 'RESTAURANT_SPECIAL_TODAY'; restaurant_id: string; restaurant_name: string; special: string; district_id: string }
  | { type: 'FAST_DELIVERY_AVAILABLE'; restaurant_id: string; restaurant_name: string; eta_minutes: number; district_id: string }
  | { type: 'DOCTOR_SLOT_AVAILABLE'; clinic_id: string; clinic_name: string; specialty: string; district_id: string }
  | { type: 'PHARMACY_NOW_OPEN'; pharmacy_id: string; pharmacy_name: string; district_id: string }
  | { type: 'PROPERTY_LISTED'; property_id: string; title: string; rent_amount: number; rooms: number; district_id: string }
  | { type: 'EVENT_CREATED'; event_id: string; title: string; starts_at: string; is_free: boolean; district_id: string }
  | { type: 'EVENT_SELLING_FAST'; event_id: string; title: string; tickets_left: number; district_id: string }
  | { type: 'AREA_DELIVERY_ACTIVE'; district_id: string; eta_minutes: number }
  | { type: 'CITY_NOTICE'; district_id: string; title: string; body: string; severity: 'info' | 'warning' | 'urgent' }
  | { type: 'POWER_OUTAGE'; district_id: string; area: string; estimated_restoration?: string }
  | { type: 'ROAD_CLOSURE'; district_id: string; road_name: string; reason: string };

@Injectable()
export class EventBus {
  constructor(@InjectQueue('city-feed') private readonly queue: Queue) {}

  async emit(payload: FeedEventPayload): Promise<void> {
    await this.queue.add(payload.type, payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  }

  async emitMany(payloads: FeedEventPayload[]): Promise<void> {
    await this.queue.addBulk(
      payloads.map((p) => ({
        name: p.type,
        data: p,
        opts: { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
      })),
    );
  }
}
