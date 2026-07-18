import { Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { PromoCode } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CreatePromoDto } from './dto/create-promo.dto';
import { UpdatePromoDto } from './dto/update-promo.dto';

@Injectable()
export class PromoService {
  constructor(private readonly prisma: PrismaService) {}

  private async getRestaurantByUserId(userId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async createPromo(userId: string, dto: CreatePromoDto): Promise<PromoCode> {
    const restaurant = await this.getRestaurantByUserId(userId);

    const existing = await this.prisma.promoCode.findUnique({
      where: { restaurant_id_code: { restaurant_id: restaurant.id, code: dto.code.toUpperCase() } },
    });
    if (existing) throw new ConflictException('Promo code already exists');

    // Validate percent discount <= 100
    if (dto.discount_type === 'PERCENT' && dto.discount_value > 100) {
      throw new BadRequestException('Percent discount cannot exceed 100');
    }

    return this.prisma.promoCode.create({
      data: {
        restaurant_id: restaurant.id,
        code: dto.code.toUpperCase(),
        description: dto.description,
        discount_type: dto.discount_type,
        discount_value: dto.discount_value,
        min_order: dto.min_order ?? 0,
        max_uses: dto.max_uses,
        valid_from: dto.valid_from ? new Date(dto.valid_from) : new Date(),
        valid_until: dto.valid_until ? new Date(dto.valid_until) : null,
      },
    });
  }

  async getPromos(userId: string): Promise<PromoCode[]> {
    const restaurant = await this.getRestaurantByUserId(userId);
    return this.prisma.promoCode.findMany({
      where: { restaurant_id: restaurant.id },
      orderBy: { created_at: 'desc' },
    });
  }

  async updatePromo(userId: string, promoId: string, dto: UpdatePromoDto): Promise<PromoCode> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const promo = await this.prisma.promoCode.findUnique({ where: { id: promoId } });
    if (!promo) throw new NotFoundException('Promo code not found');
    if (promo.restaurant_id !== restaurant.id) throw new ForbiddenException('Promo does not belong to your restaurant');

    if (dto.discount_value !== undefined && promo.discount_type === 'PERCENT' && dto.discount_value > 100) {
      throw new BadRequestException('Percent discount cannot exceed 100');
    }

    return this.prisma.promoCode.update({
      where: { id: promoId },
      data: {
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.discount_value !== undefined && { discount_value: dto.discount_value }),
        ...(dto.min_order !== undefined && { min_order: dto.min_order }),
        ...(dto.max_uses !== undefined && { max_uses: dto.max_uses }),
        ...(dto.valid_until !== undefined && { valid_until: new Date(dto.valid_until) }),
        ...(dto.is_active !== undefined && { is_active: dto.is_active }),
      },
    });
  }

  async deletePromo(userId: string, promoId: string): Promise<{ id: string }> {
    const restaurant = await this.getRestaurantByUserId(userId);
    const promo = await this.prisma.promoCode.findUnique({ where: { id: promoId } });
    if (!promo) throw new NotFoundException('Promo code not found');
    if (promo.restaurant_id !== restaurant.id) throw new ForbiddenException('Promo does not belong to your restaurant');

    await this.prisma.promoCode.delete({ where: { id: promoId } });
    return { id: promoId };
  }

  /** Validate a promo code for a given order total (used by customer checkout) */
  async validatePromo(restaurantId: string, code: string, orderTotal: number) {
    const promo = await this.prisma.promoCode.findUnique({
      where: { restaurant_id_code: { restaurant_id: restaurantId, code: code.toUpperCase() } },
    });

    if (!promo || !promo.is_active) throw new BadRequestException('Invalid promo code');
    if (promo.valid_from > new Date()) throw new BadRequestException('Promo code not yet active');
    if (promo.valid_until && promo.valid_until < new Date()) throw new BadRequestException('Promo code has expired');
    if (promo.max_uses && promo.used_count >= promo.max_uses) throw new BadRequestException('Promo code usage limit reached');
    if (orderTotal < Number(promo.min_order)) throw new BadRequestException(
      `Minimum order of ₦${promo.min_order} required for this promo`,
    );

    let discount = 0;
    if (promo.discount_type === 'PERCENT') {
      discount = (orderTotal * Number(promo.discount_value)) / 100;
    } else {
      discount = Math.min(Number(promo.discount_value), orderTotal);
    }

    return {
      promo_code_id: promo.id,
      code: promo.code,
      discount_type: promo.discount_type,
      discount_value: Number(promo.discount_value),
      discount_amount: discount,
    };
  }
}
