import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Product } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { MerchantService } from './merchant.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
    private readonly merchantService: MerchantService,
  ) {}

  async addProduct(userId: string, dto: CreateProductDto): Promise<Product> {
    const merchant = await this.merchantService.getMerchantByUserId(userId);

    return this.prisma.product.create({
      data: {
        merchant_id: merchant.id,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        image_url: dto.image_url,
        category: dto.category,
        in_stock: dto.in_stock ?? true,
        stock_count: dto.stock_count ?? 0,
      },
    });
  }

  async updateProduct(userId: string, productId: string, dto: UpdateProductDto): Promise<Product> {
    const merchant = await this.merchantService.getMerchantByUserId(userId);

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    if (product.merchant_id !== merchant.id) {
      throw new ForbiddenException('Product does not belong to your merchant');
    }

    const wasOutOfStock = !product.in_stock;

    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: dto,
    });

    if (wasOutOfStock && updated.in_stock) {
      await this.eventBus.emit({
        type: 'PRODUCT_BACK_IN_STOCK',
        product_id: updated.id,
        product_name: updated.name,
        merchant_name: merchant.name,
        district_id: merchant.district_id,
      });
    }

    return updated;
  }

  async getMerchantProducts(merchantId: string): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: { merchant_id: merchantId, is_active: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async getProductById(productId: string): Promise<Product & { merchant: any }> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { merchant: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
}
