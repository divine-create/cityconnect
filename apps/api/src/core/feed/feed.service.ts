import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FeedEvent, Prisma } from '@prisma/client';
import { CityNoticeDto } from './dto/city-notice.dto';
import { FeedGateway } from './feed.gateway';
import { PrismaService } from './prisma.service';

export interface FeedResponse {
  events: FeedEvent[];
  next_cursor: string | null;
  has_more: boolean;
}

@Injectable()
export class FeedService implements OnModuleInit {
  private readonly logger = new Logger(FeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: FeedGateway,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const launchDistrictId = this.config.get<string>('LAUNCH_DISTRICT_ID', 'yaba-lagos');
    await this.prisma.district.upsert({
      where: { id: launchDistrictId },
      update: {},
      create: {
        id: launchDistrictId,
        name: 'Yaba',
        city: 'Lagos',
        state: 'Lagos',
        lat: 6.5158,
        lng: 3.3716,
        radius_km: 3,
      },
    });
    this.logger.log(`Launch district seeded: ${launchDistrictId}`);
  }

  async getDistrictFeed(districtId: string, cursor?: string, limit = 20): Promise<FeedResponse> {
    const now = new Date();
    const where: Prisma.FeedEventWhereInput = {
      district_id: districtId,
      OR: [{ expires_at: null }, { expires_at: { gte: now } }],
      ...(cursor ? { created_at: { lt: new Date(cursor) } } : {}),
    };

    const events = await this.prisma.feedEvent.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: limit + 1,
    });

    const has_more = events.length > limit;
    const data = has_more ? events.slice(0, limit) : events;
    const next_cursor = has_more ? data[data.length - 1].created_at.toISOString() : null;

    return { events: data, next_cursor, has_more };
  }

  async createCityNotice(districtId: string, dto: CityNoticeDto): Promise<FeedEvent> {
    const expires_at = dto.expires_in_hours
      ? new Date(Date.now() + dto.expires_in_hours * 3_600_000)
      : null;

    const event = await this.prisma.feedEvent.create({
      data: {
        district_id: districtId,
        type: 'CITY_NOTICE',
        title: dto.title,
        body: dto.body,
        expires_at,
        payload: { severity: dto.severity, district_id: districtId } as Prisma.InputJsonValue,
      },
    });

    this.gateway.emitToDistrict(districtId, event);
    return event;
  }
}
