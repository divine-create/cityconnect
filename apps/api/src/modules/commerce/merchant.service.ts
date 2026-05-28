import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { Merchant, MerchantCategory } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { CreateMerchantDto } from './dto/create-merchant.dto';
import { UpdateMerchantDto } from './dto/update-merchant.dto';

@Injectable()
export class MerchantService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
  ) {}

  async onboardMerchant(userId: string, dto: CreateMerchantDto): Promise<Merchant> {
    const existing = await this.prisma.merchant.findUnique({ where: { user_id: userId } });
    if (existing) throw new ConflictException('Merchant account already exists for this user');

    const merchant = await this.prisma.merchant.create({
      data: {
        user_id: userId,
        name: dto.name,
        description: dto.description,
        category: dto.category,
        address: dto.address,
        district_id: dto.district_id,
        lat: dto.lat,
        lng: dto.lng,
        phone: dto.phone,
        logo_url: dto.logo_url,
        is_open: dto.is_open ?? false,
      },
    });

    if (merchant.is_open) {
      await this.eventBus.emit({
        type: 'STORE_NOW_OPEN',
        merchant_id: merchant.id,
        merchant_name: merchant.name,
        district_id: merchant.district_id,
      });
    }

    return merchant;
  }

  async getMerchantByUserId(userId: string): Promise<Merchant> {
    const merchant = await this.prisma.merchant.findUnique({ where: { user_id: userId } });
    if (!merchant) throw new NotFoundException('Merchant account not found');
    return merchant;
  }

  async getMerchantById(merchantId: string): Promise<Merchant & { products: any[] }> {
    const merchant = await this.prisma.merchant.findUnique({
      where: { id: merchantId },
      include: {
        products: {
          where: { is_active: true },
          orderBy: [{ category: 'asc' }, { name: 'asc' }],
        },
      },
    });
    if (!merchant) throw new NotFoundException('Merchant not found');
    return merchant;
  }

  async updateMerchant(userId: string, dto: UpdateMerchantDto): Promise<Merchant> {
    const merchant = await this.getMerchantByUserId(userId);
    const wasOpen = merchant.is_open;
    const { flash_sale_pct, ...merchantFields } = dto;

    const updated = await this.prisma.merchant.update({
      where: { id: merchant.id },
      data: merchantFields,
    });

    if (!wasOpen && updated.is_open) {
      await this.eventBus.emit({
        type: 'STORE_NOW_OPEN',
        merchant_id: updated.id,
        merchant_name: updated.name,
        district_id: updated.district_id,
      });
    }

    if (flash_sale_pct !== undefined) {
      await this.eventBus.emit({
        type: 'FLASH_SALE_STARTED',
        merchant_id: updated.id,
        merchant_name: updated.name,
        discount_pct: flash_sale_pct,
        district_id: updated.district_id,
      });
    }

    return updated;
  }

  async getDistrictMerchants(districtId: string, category?: MerchantCategory): Promise<Merchant[]> {
    return this.prisma.merchant.findMany({
      where: {
        district_id: districtId,
        is_active: true,
        ...(category ? { category } : {}),
      },
      orderBy: [{ is_open: 'desc' }, { name: 'asc' }],
    });
  }
}
