import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { RegisterRiderDto } from './dto/register-rider.dto';
import { UpdateRiderStatusDto } from './dto/update-rider-status.dto';
import { UpdateRiderLocationDto } from './dto/update-rider-location.dto';

@Injectable()
export class RiderService {
  private readonly logger = new Logger(RiderService.name);
  private readonly redis: Redis;

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
    private readonly config: ConfigService,
  ) {
    this.redis = new Redis(this.config.get<string>('REDIS_URL')!);
  }

  async registerRider(userId: string, dto: RegisterRiderDto): Promise<any> {
    const existing = await this.prisma.rider.findUnique({ where: { user_id: userId } });
    if (existing) return existing;

    return this.prisma.rider.create({
      data: {
        user_id: userId,
        name: dto.name,
        phone: dto.phone,
        vehicle_type: (dto.vehicle_type as any) ?? 'MOTORCYCLE',
        district_id: dto.district_id,
        is_online: false,
        is_verified: true, // Auto-verified for MVP
      },
    });
  }

  async getRiderByUserId(userId: string): Promise<any> {
    const rider = await this.prisma.rider.findUnique({ where: { user_id: userId } });
    if (!rider) throw new NotFoundException('Rider not found');
    return rider;
  }

  async updateRiderStatus(userId: string, dto: UpdateRiderStatusDto): Promise<any> {
    const rider = await this.getRiderByUserId(userId);
    const updated = await this.prisma.rider.update({
      where: { id: rider.id },
      data: { is_online: dto.is_online },
    });

    if (dto.is_online) {
      await this.eventBus.emit({
        type: 'AREA_DELIVERY_ACTIVE',
        district_id: rider.district_id,
        eta_minutes: 20,
      });
    }

    return updated;
  }

  async updateRiderLocation(userId: string, dto: UpdateRiderLocationDto): Promise<any> {
    const rider = await this.getRiderByUserId(userId);
    const updated = await this.prisma.rider.update({
      where: { id: rider.id },
      data: { lat: dto.lat, lng: dto.lng },
    });

    await this.redis.set(
      `rider:location:${rider.id}`,
      JSON.stringify({ lat: dto.lat, lng: dto.lng, updated_at: new Date() }),
      'EX',
      300,
    );

    return updated;
  }

  async getOnlineRiders(districtId: string): Promise<any[]> {
    return this.prisma.rider.findMany({
      where: { district_id: districtId, is_online: true, is_verified: true },
      orderBy: { updated_at: 'desc' },
    });
  }

  async getRiderStats(userId: string): Promise<any> {
    const rider = await this.getRiderByUserId(userId);

    const totalDeliveries = await this.prisma.deliveryJob.count({
      where: { rider_id: rider.id, status: 'DELIVERED' },
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayDeliveries = await this.prisma.deliveryJob.count({
      where: {
        rider_id: rider.id,
        status: 'DELIVERED',
        created_at: { gte: todayStart },
      },
    });

    return {
      total_deliveries: totalDeliveries,
      today_deliveries: todayDeliveries,
      is_online: rider.is_online,
      is_verified: rider.is_verified,
    };
  }
}
