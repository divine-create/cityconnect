import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { RestaurantAnnouncement } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

@Injectable()
export class AnnouncementService {
  constructor(private readonly prisma: PrismaService) {}

  private async getRestaurantByUserId(userId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async createAnnouncement(userId: string, dto: CreateAnnouncementDto): Promise<RestaurantAnnouncement> {
    const restaurant = await this.getRestaurantByUserId(userId);
    return this.prisma.restaurantAnnouncement.create({
      data: {
        restaurant_id: restaurant.id,
        title: dto.title,
        body: dto.body,
        expires_at: dto.expires_at ? new Date(dto.expires_at) : null,
      },
    });
  }

  async getAnnouncements(userId: string): Promise<RestaurantAnnouncement[]> {
    const restaurant = await this.getRestaurantByUserId(userId);
    return this.prisma.restaurantAnnouncement.findMany({
      where: { restaurant_id: restaurant.id },
      orderBy: { created_at: 'desc' },
    });
  }

  /** Get active announcements for a restaurant (public — shown to consumers) */
  async getActiveAnnouncements(restaurantId: string): Promise<RestaurantAnnouncement[]> {
    const now = new Date();
    return this.prisma.restaurantAnnouncement.findMany({
      where: {
        restaurant_id: restaurantId,
        is_active: true,
        OR: [
          { expires_at: null },
          { expires_at: { gt: now } },
        ],
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async toggleAnnouncement(userId: string, announcementId: string, isActive: boolean): Promise<RestaurantAnnouncement> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const announcement = await this.prisma.restaurantAnnouncement.findUnique({ where: { id: announcementId } });
    if (!announcement) throw new NotFoundException('Announcement not found');
    if (announcement.restaurant_id !== restaurant.id) throw new ForbiddenException('Announcement does not belong to your restaurant');

    return this.prisma.restaurantAnnouncement.update({
      where: { id: announcementId },
      data: { is_active: isActive },
    });
  }

  async deleteAnnouncement(userId: string, announcementId: string): Promise<{ id: string }> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const announcement = await this.prisma.restaurantAnnouncement.findUnique({ where: { id: announcementId } });
    if (!announcement) throw new NotFoundException('Announcement not found');
    if (announcement.restaurant_id !== restaurant.id) throw new ForbiddenException('Announcement does not belong to your restaurant');

    await this.prisma.restaurantAnnouncement.delete({ where: { id: announcementId } });
    return { id: announcementId };
  }
}
