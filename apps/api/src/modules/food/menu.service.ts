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
        ...(dto.is_staff_pick !== undefined && { is_staff_pick: dto.is_staff_pick }),
        ...(dto.sort_order !== undefined && { sort_order: dto.sort_order }),
      },
    });
  }

  // Persist a new display order for the operator's menu (drag/reorder).
  async reorderMenu(userId: string, ids: string[]): Promise<{ count: number }> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const owned = await this.prisma.menuItem.findMany({
      where: { id: { in: ids }, restaurant_id: restaurant.id },
      select: { id: true },
    });
    const ownedIds = new Set(owned.map((i) => i.id));
    if (ownedIds.size !== ids.length) {
      throw new ForbiddenException('One or more items do not belong to your restaurant');
    }

    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.menuItem.update({ where: { id }, data: { sort_order: index } }),
      ),
    );
    return { count: ids.length };
  }

  // Consumer view — adds a computed `is_popular` ("Most Ordered") flag.
  async getRestaurantMenu(restaurantId: string): Promise<(MenuItem & { is_popular: boolean })[]> {
    const items = await this.prisma.menuItem.findMany({
      where: { restaurant_id: restaurantId, is_active: true },
      orderBy: [{ sort_order: 'asc' }, { category: 'asc' }, { name: 'asc' }],
    });

    const popularIds = await this.getPopularItemIds(restaurantId);
    return items.map((item) => ({ ...item, is_popular: popularIds.has(item.id) }));
  }

  // Operator view: all live items including those 86'd (unavailable), but not deleted.
  async getOwnMenu(userId: string): Promise<MenuItem[]> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    return this.prisma.menuItem.findMany({
      where: { restaurant_id: restaurant.id, is_active: true },
      orderBy: [{ sort_order: 'asc' }, { category: 'asc' }, { name: 'asc' }],
    });
  }

  // Top 3 most-ordered items for a restaurant (by total quantity sold).
  private async getPopularItemIds(restaurantId: string): Promise<Set<string>> {
    const grouped = await this.prisma.foodOrderItem.groupBy({
      by: ['menu_item_id'],
      where: { order: { restaurant_id: restaurantId } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 3,
    });
    return new Set(grouped.filter((g) => (g._sum.quantity ?? 0) > 0).map((g) => g.menu_item_id));
  }

  // Soft delete — keeps historical order items intact.
  async deleteMenuItem(userId: string, itemId: string): Promise<{ id: string }> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const item = await this.prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Menu item not found');
    if (item.restaurant_id !== restaurant.id) throw new ForbiddenException('Item does not belong to your restaurant');

    await this.prisma.menuItem.update({ where: { id: itemId }, data: { is_active: false } });
    return { id: itemId };
  }
}
