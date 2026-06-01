import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { User, MerchantCategory, OrderStatus } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { MerchantService } from './merchant.service';
import { ProductService } from './product.service';
import { OrderService } from './order.service';
import { CreateMerchantDto } from './dto/create-merchant.dto';
import { UpdateMerchantDto } from './dto/update-merchant.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('commerce')
export class CommerceController {
  constructor(
    private readonly merchantService: MerchantService,
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
  ) {}

  // ── Public: browse ────────────────────────────────────────────────────────

  @Get('merchants')
  @Public()
  async getDistrictMerchants(
    @Query('district_id') districtId: string,
    @Query('category') category?: MerchantCategory,
  ) {
    if (!districtId) throw new BadRequestException('district_id is required');
    return this.merchantService.getDistrictMerchants(districtId, category);
  }

  @Get('products/:id')
  @Public()
  async getProduct(@Param('id') productId: string) {
    return this.productService.getProductById(productId);
  }

  // ── Protected: merchant self-service ─────────────────────────────────────
  // NOTE: /me routes must be declared before /:id to avoid Express shadowing

  @Post('merchants')
  async onboardMerchant(@CurrentUser() user: User, @Body() dto: CreateMerchantDto) {
    return this.merchantService.onboardMerchant(user.id, dto);
  }

  @Get('merchants/me')
  async getMyMerchant(@CurrentUser() user: User) {
    return this.merchantService.getMerchantByUserId(user.id);
  }

  @Patch('merchants/me')
  async updateMerchant(@CurrentUser() user: User, @Body() dto: UpdateMerchantDto) {
    return this.merchantService.updateMerchant(user.id, dto);
  }

  @Get('merchants/me/products')
  async getMyProducts(@CurrentUser() user: User) {
    const merchant = await this.merchantService.getMerchantByUserId(user.id);
    return this.productService.getMerchantProducts(merchant.id);
  }

  @Get('merchants/me/orders')
  async getMerchantOrders(
    @CurrentUser() user: User,
    @Query('status') status?: OrderStatus,
  ) {
    const merchant = await this.merchantService.getMerchantByUserId(user.id);
    return this.orderService.getMerchantOrders(merchant.id, status);
  }

  @Patch('merchants/me/orders/:orderId/status')
  async updateOrderStatus(
    @CurrentUser() user: User,
    @Param('orderId') orderId: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateOrderStatus(user.id, orderId, dto);
  }

  @Post('merchants/me/products')
  async addProduct(@CurrentUser() user: User, @Body() dto: CreateProductDto) {
    return this.productService.addProduct(user.id, dto);
  }

  @Patch('merchants/me/products/:productId')
  async updateProduct(
    @CurrentUser() user: User,
    @Param('productId') productId: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productService.updateProduct(user.id, productId, dto);
  }

  // ── Public: merchant/product detail (parameterized — after static /me) ───

  @Get('merchants/:id')
  @Public()
  async getMerchant(@Param('id') merchantId: string) {
    return this.merchantService.getMerchantById(merchantId);
  }

  @Get('merchants/:id/products')
  @Public()
  async getMerchantProducts(@Param('id') merchantId: string) {
    return this.productService.getMerchantProducts(merchantId);
  }

  // ── Protected: buyer orders ───────────────────────────────────────────────

  @Post('orders')
  async createOrder(@CurrentUser() user: User, @Body() dto: CreateOrderDto) {
    return this.orderService.createOrder(user.id, dto);
  }

  @Get('orders/my')
  async getBuyerOrders(@CurrentUser() user: User) {
    return this.orderService.getBuyerOrders(user.id);
  }
}
