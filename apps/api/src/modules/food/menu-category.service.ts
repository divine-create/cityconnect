import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { MenuCategory } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class MenuCategoryService {
  constructor(private readonly prisma: PrismaService) {}

  private async getRestaurantByUserId(userId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async createCategory(userId: string, dto: CreateCategoryDto): Promise<MenuCategory> {
    const restaurant = await this.getRestaurantByUserId(userId);

    const maxOrder = await this.prisma.menuCategory.aggregate({
      where: { restaurant_id: restaurant.id },
      _max: { sort_order: true },
    });

    return this.prisma.menuCategory.create({
      data: {
        restaurant_id: restaurant.id,
        name: dto.name,
        sort_order: dto.sort_order ?? (maxOrder._max.sort_order ?? 0) + 1,
      },
    });
  }

  async getCategories(userId: string): Promise<MenuCategory[]> {
    const restaurant = await this.getRestaurantByUserId(userId);
    return this.prisma.menuCategory.findMany({
      where: { restaurant_id: restaurant.id, is_active: true },
      orderBy: { sort_order: 'asc' },
      include: { _count: { select: { menu_items: true } } },
    });
  }

  async getPublicCategories(restaurantId: string): Promise<MenuCategory[]> {
    return this.prisma.menuCategory.findMany({
      where: { restaurant_id: restaurantId, is_active: true },
      orderBy: { sort_order: 'asc' },
      include: { _count: { select: { menu_items: { where: { is_active: true, is_available: true } } } } },
    });
  }

  async updateCategory(userId: string, categoryId: string, dto: UpdateCategoryDto): Promise<MenuCategory> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const category = await this.prisma.menuCategory.findUnique({ where: { id: categoryId } });
    if (!category) throw new NotFoundException('Category not found');
    if (category.restaurant_id !== restaurant.id) throw new ForbiddenException('Category does not belong to your restaurant');

    return this.prisma.menuCategory.update({
      where: { id: categoryId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.sort_order !== undefined && { sort_order: dto.sort_order }),
        ...(dto.is_active !== undefined && { is_active: dto.is_active }),
      },
    });
  }

  async deleteCategory(userId: string, categoryId: string): Promise<{ id: string }> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const category = await this.prisma.menuCategory.findUnique({ where: { id: categoryId } });
    if (!category) throw new NotFoundException('Category not found');
    if (category.restaurant_id !== restaurant.id) throw new ForbiddenException('Category does not belong to your restaurant');

    // Soft-delete category, unlink menu items
    await this.prisma.$transaction([
      this.prisma.menuItem.updateMany({
        where: { category_id: categoryId },
        data: { category_id: null },
      }),
      this.prisma.menuCategory.update({
        where: { id: categoryId },
        data: { is_active: false },
      }),
    ]);

    return { id: categoryId };
  }

  async reorderCategories(userId: string, ids: string[]): Promise<{ count: number }> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const owned = await this.prisma.menuCategory.findMany({
      where: { id: { in: ids }, restaurant_id: restaurant.id },
      select: { id: true },
    });
    if (owned.length !== ids.length) {
      throw new ForbiddenException('One or more categories do not belong to your restaurant');
    }

    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.menuCategory.update({ where: { id }, data: { sort_order: index } }),
      ),
    );
    return { count: ids.length };
  }
}
