import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { FoodOrder, FoodRating, FoodOrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { EventBus } from '../../platform/event-bus';
import { DispatchBus } from '../../platform/dispatch-bus';
import { CreateFoodOrderDto } from './dto/create-food-order.dto';
import { UpdateFoodOrderStatusDto } from './dto/update-food-order-status.dto';
import { RateRestaurantDto } from './dto/rate-restaurant.dto';
import { PromoService } from './promo.service';

const DELIVERY_FEE = 500;

@Injectable()
export class FoodOrderService {
  private readonly logger = new Logger(FoodOrderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
    private readonly eventBus: EventBus,
    private readonly dispatchBus: DispatchBus,
    private readonly promoService: PromoService,
  ) {}

  async createFoodOrder(customerId: string, dto: CreateFoodOrderDto): Promise<FoodOrder & { items: any[] }> {
    const menuItemIds = dto.items.map((i) => i.menu_item_id);
    const menuItems = await this.prisma.menuItem.findMany({
      where: { id: { in: menuItemIds }, is_active: true, is_available: true },
      include: { restaurant: true },
    });

    if (menuItems.length !== menuItemIds.length) {
      throw new BadRequestException('One or more menu items not found or unavailable');
    }

    const restaurantIds = new Set(menuItems.map((m) => m.restaurant_id));
    if (restaurantIds.size > 1 || !restaurantIds.has(dto.restaurant_id)) {
      throw new BadRequestException('All items must belong to the specified restaurant');
    }

    const restaurant = menuItems[0].restaurant;

    if (!restaurant.is_open) {
      throw new BadRequestException('Restaurant is currently closed');
    }
    if (restaurant.paused_until && restaurant.paused_until > new Date()) {
      throw new BadRequestException('Restaurant is not accepting new orders right now');
    }

    const itemMap = new Map(menuItems.map((m) => [m.id, m]));

    let subtotal = new Prisma.Decimal(0);
    const orderItems = dto.items.map((item) => {
      const menuItem = itemMap.get(item.menu_item_id)!;
      const unitPrice = new Prisma.Decimal(menuItem.price.toString());
      const lineTotal = unitPrice.mul(item.quantity);
      subtotal = subtotal.add(lineTotal);
      return { menu_item_id: item.menu_item_id, quantity: item.quantity, unit_price: unitPrice, subtotal: lineTotal, notes: item.notes };
    });

    // Apply promo code if provided
    let discountAmount = new Prisma.Decimal(0);
    let promoCodeId: string | null = null;

    if (dto.promo_code) {
      const promoResult = await this.promoService.validatePromo(
        dto.restaurant_id,
        dto.promo_code,
        subtotal.toNumber(),
      );
      discountAmount = new Prisma.Decimal(promoResult.discount_amount);
      promoCodeId = promoResult.promo_code_id;
    }

    const deliveryFee = new Prisma.Decimal(DELIVERY_FEE);
    const total = subtotal.sub(discountAmount).add(deliveryFee);

    // Ensure total doesn't go below 0
    if (total.lt(0)) {
      throw new BadRequestException('Discount exceeds order total');
    }

    const wallet = await this.paymentsService.getWallet(customerId);
    if (new Prisma.Decimal(wallet.balance.toString()).lt(total)) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.foodOrder.create({
        data: {
          restaurant_id: dto.restaurant_id,
          customer_id: customerId,
          total_amount: total,
          delivery_fee: deliveryFee,
          discount_amount: discountAmount,
          promo_code_id: promoCodeId,
          delivery_address: dto.delivery_address,
          notes: dto.notes,
          estimated_time: restaurant.prep_time_min,
          items: {
            create: orderItems.map((item) => ({
              menu_item_id: item.menu_item_id,
              quantity: item.quantity,
              unit_price: item.unit_price,
              subtotal: item.subtotal,
              notes: item.notes,
            })),
          },
        },
        include: { items: true },
      });

      // Create initial order update
      await tx.orderUpdate.create({
        data: {
          order_id: newOrder.id,
          status: 'PENDING',
          note: 'Order placed',
          created_by: customerId,
        },
      });

      // Increment promo usage
      if (promoCodeId) {
        await tx.promoCode.update({
          where: { id: promoCodeId },
          data: { used_count: { increment: 1 } },
        });
      }

      return newOrder;
    });

    try {
      await this.paymentsService.debitWallet(
        wallet.id,
        total.toNumber(),
        `Food order: ${order.id}`,
        { order_id: order.id, restaurant_id: dto.restaurant_id },
      );
    } catch (err) {
      this.logger.error(`Wallet debit failed for food order ${order.id}: ${err}`);
      await this.prisma.foodOrder.update({
        where: { id: order.id },
        data: { status: FoodOrderStatus.CANCELLED },
      });
      throw err;
    }

    // Fetch customer phone for the delivery job
    const customer = await this.prisma.user.findUnique({
      where: { id: customerId },
      select: { phone: true },
    });

    await this.dispatchBus.emit({
      type: 'FOOD_ORDER_PLACED',
      order_id: order.id,
      restaurant_id: restaurant.id,
      restaurant_name: restaurant.name,
      restaurant_address: restaurant.address,
      pickup_lat: restaurant.lat ?? 0,
      pickup_lng: restaurant.lng ?? 0,
      dropoff_address: dto.delivery_address ?? 'To be confirmed by customer',
      customer_id: customerId,
      customer_phone: customer?.phone ?? '',
      delivery_fee: DELIVERY_FEE,
    });

    if (restaurant.prep_time_min < 20) {
      await this.eventBus.emit({
        type: 'FAST_DELIVERY_AVAILABLE',
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
        eta_minutes: restaurant.prep_time_min,
        district_id: restaurant.district_id,
      });
    }

    return order;
  }

  async updateFoodOrderStatus(
    restaurantUserId: string,
    orderId: string,
    dto: UpdateFoodOrderStatusDto,
  ): Promise<FoodOrder> {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: restaurantUserId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const order = await this.prisma.foodOrder.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.restaurant_id !== restaurant.id) throw new ForbiddenException('Order does not belong to your restaurant');

    if (order.status === FoodOrderStatus.DELIVERED || order.status === FoodOrderStatus.CANCELLED) {
      throw new BadRequestException(`Order is already ${order.status.toLowerCase()}`);
    }

    const isCancelling = dto.status === FoodOrderStatus.CANCELLED;

    const updated = await this.prisma.$transaction(async (tx) => {
      const orderUpdate = await tx.foodOrder.update({
        where: { id: orderId },
        data: {
          status: dto.status,
          ...(isCancelling && { cancel_reason: dto.reason ?? 'Rejected by restaurant' }),
        },
      });

      // Log the status update
      await tx.orderUpdate.create({
        data: {
          order_id: orderId,
          status: dto.status,
          note: dto.reason,
          created_by: restaurantUserId,
        },
      });

      return orderUpdate;
    });

    // Refund the customer when a paid order is rejected/cancelled by the restaurant.
    if (isCancelling) {
      try {
        const customerWallet = await this.paymentsService.getWallet(order.customer_id);
        await this.paymentsService.creditWallet(
          customerWallet.id,
          order.total_amount.toNumber(),
          `Refund for cancelled food order: ${orderId}`,
          { order_id: orderId, reason: 'order_rejected' },
        );
      } catch (err) {
        this.logger.error(`Refund failed for cancelled food order ${orderId}: ${err}`);
      }
    }

    return updated;
  }

  async rateRestaurant(customerId: string, dto: RateRestaurantDto): Promise<FoodRating> {
    const order = await this.prisma.foodOrder.findUnique({ where: { id: dto.order_id } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.customer_id !== customerId) throw new ForbiddenException('Order does not belong to you');
    if (order.status !== FoodOrderStatus.DELIVERED) {
      throw new BadRequestException('Can only rate after delivery');
    }

    const existing = await this.prisma.foodRating.findUnique({ where: { order_id: dto.order_id } });
    if (existing) throw new ConflictException('Order already rated');

    const rating = await this.prisma.foodRating.create({
      data: {
        restaurant_id: order.restaurant_id,
        customer_id: customerId,
        order_id: dto.order_id,
        rating: dto.rating,
        delivery_rating: dto.delivery_rating,
        comment: dto.comment,
      },
    });

    const agg = await this.prisma.foodRating.aggregate({
      where: { restaurant_id: order.restaurant_id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await this.prisma.restaurant.update({
      where: { id: order.restaurant_id },
      data: {
        avg_rating: agg._avg.rating ?? 0,
        rating_count: agg._count.rating,
      },
    });

    return rating;
  }

  async markOrderDeliveredAndPayRestaurant(orderId: string): Promise<void> {
    const order = await this.prisma.foodOrder.findUnique({ where: { id: orderId } });
    if (!order || order.status === FoodOrderStatus.DELIVERED) return;

    await this.prisma.$transaction(async (tx) => {
      await tx.foodOrder.update({
        where: { id: orderId },
        data: { status: FoodOrderStatus.DELIVERED },
      });

      await tx.orderUpdate.create({
        data: {
          order_id: orderId,
          status: 'DELIVERED',
          note: 'Order delivered by rider',
        },
      });
    });

    const restaurant = await this.prisma.restaurant.findUnique({ where: { id: order.restaurant_id } });
    if (!restaurant) return;

    try {
      const restaurantWallet = await this.paymentsService.getWallet(restaurant.user_id);
      
      const total = new Prisma.Decimal(order.total_amount.toString());
      const deliveryFee = new Prisma.Decimal(order.delivery_fee.toString());
      const discount = new Prisma.Decimal(order.discount_amount.toString());
      
      const subtotal = total.sub(deliveryFee).add(discount);
      const commission = subtotal.mul(0.10); // 10% platform commission
      const merchantPayout = subtotal.sub(discount).sub(commission);

      if (merchantPayout.toNumber() > 0) {
        await this.paymentsService.creditWallet(
          restaurantWallet.id,
          merchantPayout.toNumber(),
          `Food order payout (less 10% commission): ${orderId}`,
          { order_id: orderId, commission: commission.toNumber() },
        );
      }
    } catch (err) {
      this.logger.error(`Restaurant credit failed for order ${orderId}: ${err}`);
    }
  }

  async getCustomerOrders(customerId: string): Promise<FoodOrder[]> {
    return this.prisma.foodOrder.findMany({
      where: { customer_id: customerId },
      include: { items: { include: { menu_item: true } }, restaurant: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getRestaurantOrders(restaurantId: string, status?: FoodOrderStatus): Promise<FoodOrder[]> {
    return this.prisma.foodOrder.findMany({
      where: {
        restaurant_id: restaurantId,
        ...(status ? { status } : {}),
      },
      include: { items: { include: { menu_item: true } } },
      orderBy: { created_at: 'desc' },
    });
  }

  /** Paginated order history for the restaurant */
  async getRestaurantOrderHistory(
    restaurantId: string,
    opts: { page?: number; limit?: number; from?: string; to?: string } = {},
  ) {
    const page = opts.page ?? 1;
    const limit = Math.min(opts.limit ?? 20, 50);
    const skip = (page - 1) * limit;

    const where: any = {
      restaurant_id: restaurantId,
      status: { in: ['DELIVERED', 'CANCELLED'] },
    };

    if (opts.from || opts.to) {
      where.created_at = {};
      if (opts.from) where.created_at.gte = new Date(opts.from);
      if (opts.to) where.created_at.lte = new Date(opts.to);
    }

    const [orders, total] = await Promise.all([
      this.prisma.foodOrder.findMany({
        where,
        include: { items: { include: { menu_item: true } } },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.foodOrder.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /** Get order with its update history */
  async getOrderWithUpdates(orderId: string) {
    return this.prisma.foodOrder.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { menu_item: true } },
        restaurant: { select: { id: true, name: true, phone: true, address: true } },
        updates: { orderBy: { created_at: 'asc' } },
      },
    });
  }
}
