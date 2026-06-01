import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { Restaurant } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';

@Injectable()
export class RestaurantService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
  ) {}

  async onboardRestaurant(userId: string, dto: CreateRestaurantDto): Promise<Restaurant> {
    const existing = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (existing) throw new ConflictException('Restaurant already exists for this user');

    const restaurant = await this.prisma.restaurant.create({
      data: {
        user_id: userId,
        name: dto.name,
        description: dto.description,
        cuisine_type: dto.cuisine_type,
        address: dto.address,
        district_id: dto.district_id,
        lat: dto.lat,
        lng: dto.lng,
        phone: dto.phone,
        logo_url: dto.logo_url,
        cover_url: dto.cover_url,
        is_open: dto.is_open ?? false,
        prep_time_min: dto.prep_time_min ?? 20,
      },
    });

    if (restaurant.is_open) {
      await this.eventBus.emit({
        type: 'RESTAURANT_SPECIAL_TODAY',
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
        special: dto.special ?? 'Now open!',
        district_id: restaurant.district_id,
      });
    }

    return restaurant;
  }

  async getRestaurantByUserId(userId: string): Promise<Restaurant> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async getRestaurantById(restaurantId: string): Promise<Restaurant> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async updateRestaurant(userId: string, dto: Partial<CreateRestaurantDto>): Promise<Restaurant> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const wasOpen = restaurant.is_open;

    const updated = await this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.cuisine_type !== undefined && { cuisine_type: dto.cuisine_type }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.logo_url !== undefined && { logo_url: dto.logo_url }),
        ...(dto.cover_url !== undefined && { cover_url: dto.cover_url }),
        ...(dto.is_open !== undefined && { is_open: dto.is_open }),
        ...(dto.prep_time_min !== undefined && { prep_time_min: dto.prep_time_min }),
      },
    });

    if (!wasOpen && updated.is_open) {
      await this.eventBus.emit({
        type: 'FAST_DELIVERY_AVAILABLE',
        restaurant_id: updated.id,
        restaurant_name: updated.name,
        eta_minutes: updated.prep_time_min,
        district_id: updated.district_id,
      });
    }

    if (dto.special) {
      await this.eventBus.emit({
        type: 'RESTAURANT_SPECIAL_TODAY',
        restaurant_id: updated.id,
        restaurant_name: updated.name,
        special: dto.special,
        district_id: updated.district_id,
      });
    }

    return updated;
  }

  async getDistrictRestaurants(
    districtId: string,
    cuisine_type?: string,
    search?: string,
  ): Promise<Restaurant[]> {
    const term = search?.trim();
    return this.prisma.restaurant.findMany({
      where: {
        district_id: districtId,
        is_active: true,
        ...(cuisine_type ? { cuisine_type } : {}),
        // Match restaurant name, cuisine, or a dish name on the menu.
        ...(term
          ? {
              OR: [
                { name: { contains: term, mode: 'insensitive' } },
                { cuisine_type: { contains: term, mode: 'insensitive' } },
                {
                  menu_items: {
                    some: { name: { contains: term, mode: 'insensitive' }, is_active: true },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ is_open: 'desc' }, { avg_rating: 'desc' }],
    });
  }

  // Pause new orders for a number of minutes (auto-resume timer).
  async pauseOrders(userId: string, minutes: number): Promise<Restaurant> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const pausedUntil = new Date(Date.now() + minutes * 60_000);
    return this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { paused_until: pausedUntil },
    });
  }

  // Resume accepting orders immediately.
  async resumeOrders(userId: string): Promise<Restaurant> {
    const restaurant = await this.getRestaurantByUserId(userId);
    return this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { paused_until: null },
    });
  }
}
