import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { MenuItem } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  async addMenuItem(userId: string, dto: CreateMenuItemDto): Promise<MenuItem> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    return this.prisma.menuItem.create({
      data: {
        restaurant_id: restaurant.id,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        image_url: dto.image_url,
        category: dto.category,
        is_available: dto.is_available ?? true,
      },
    });
  }

  async updateMenuItem(userId: string, itemId: string, dto: Partial<CreateMenuItemDto>): Promise<MenuItem> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const item = await this.prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Menu item not found');
    if (item.restaurant_id !== restaurant.id) throw new ForbiddenException('Item does not belong to your restaurant');

    return this.prisma.menuItem.update({
      where: { id: itemId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.image_url !== undefined && { image_url: dto.image_url }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.is_available !== undefined && { is_available: dto.is_available }),
      },
    });
  }

  async getRestaurantMenu(restaurantId: string): Promise<MenuItem[]> {
    return this.prisma.menuItem.findMany({
      where: { restaurant_id: restaurantId, is_active: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }
}
