import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Order, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { DispatchBus } from '../../platform/dispatch-bus';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

const DELIVERY_FEE = 500;

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
    private readonly dispatchBus: DispatchBus,
  ) {}

  async createOrder(buyerId: string, dto: CreateOrderDto): Promise<Order & { items: any[] }> {
    const productIds = dto.items.map((i) => i.product_id);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, is_active: true },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more products not found or inactive');
    }

    const outOfStock = products.filter((p) => !p.in_stock);
    if (outOfStock.length > 0) {
      throw new BadRequestException(
        `Product(s) out of stock: ${outOfStock.map((p) => p.name).join(', ')}`,
      );
    }

    const merchantIds = new Set(products.map((p) => p.merchant_id));
    if (merchantIds.size > 1 || !merchantIds.has(dto.merchant_id)) {
      throw new BadRequestException('All products must belong to the specified merchant');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    let total = new Prisma.Decimal(0);
    const orderItems = dto.items.map((item) => {
      const product = productMap.get(item.product_id)!;
      const unitPrice = new Prisma.Decimal(product.price.toString());
      const subtotal = unitPrice.mul(item.quantity);
      total = total.add(subtotal);
      return { product_id: item.product_id, quantity: item.quantity, unit_price: unitPrice, subtotal };
    });

    const subtotal = total;
    const finalTotal = subtotal.add(DELIVERY_FEE);

    const wallet = await this.paymentsService.getWallet(buyerId);
    if (new Prisma.Decimal(wallet.balance.toString()).lt(finalTotal)) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    // Create order, items and decrement stock atomically
    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          merchant_id: dto.merchant_id,
          buyer_id: buyerId,
          total_amount: finalTotal,
          delivery_address: dto.delivery_address,
          notes: dto.notes,
          items: {
            create: orderItems.map((item) => ({
              product_id: item.product_id,
              quantity: item.quantity,
              unit_price: item.unit_price,
              subtotal: item.subtotal,
            })),
          },
        },
        include: { items: true },
      });

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.product_id },
          data: { stock_count: { decrement: item.quantity } },
        });
      }

      return newOrder;
    });

    // Debit buyer wallet; cancel order on failure
    try {
      await this.paymentsService.debitWallet(
        wallet.id,
        finalTotal.toNumber(),
        `Commerce order: ${order.id}`,
        { order_id: order.id, merchant_id: dto.merchant_id },
      );
    } catch (err) {
      this.logger.error(`Wallet debit failed for order ${order.id}: ${err}`);
      await this.prisma.$transaction(async (tx) => {
        await tx.order.update({ where: { id: order.id }, data: { status: OrderStatus.CANCELLED } });
        for (const item of dto.items) {
          await tx.product.update({
            where: { id: item.product_id },
            data: { stock_count: { increment: item.quantity } },
          });
        }
      });
      throw err;
    }

    // Fetch customer phone and merchant location for the delivery job
    const [customer, merchant] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: buyerId }, select: { phone: true } }),
      this.prisma.merchant.findUnique({ where: { id: dto.merchant_id } }),
    ]);

    if (merchant) {
      await this.dispatchBus.emit({
        type: 'COMMERCE_ORDER_PLACED',
        order_id: order.id,
        merchant_id: merchant.id,
        merchant_name: merchant.name,
        merchant_address: merchant.address,
        pickup_lat: merchant.lat ?? 0,
        pickup_lng: merchant.lng ?? 0,
        dropoff_address: dto.delivery_address ?? 'To be confirmed by customer',
        customer_id: buyerId,
        customer_phone: customer?.phone ?? '',
        delivery_fee: DELIVERY_FEE,
      });
    }

    return order;
  }

  async markOrderDeliveredAndPayMerchant(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.status === OrderStatus.DELIVERED) return;

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.DELIVERED },
    });

    const merchant = await this.prisma.merchant.findUnique({ where: { id: order.merchant_id } });
    if (!merchant) return;

    try {
      const merchantWallet = await this.paymentsService.getWallet(merchant.user_id);
      
      const totalAmount = new Prisma.Decimal(order.total_amount.toString());
      const subtotal = totalAmount.sub(DELIVERY_FEE);
      const commission = subtotal.mul(0.10); // 10% platform commission
      const merchantPayout = subtotal.sub(commission);

      if (merchantPayout.toNumber() > 0) {
        await this.paymentsService.creditWallet(
          merchantWallet.id,
          merchantPayout.toNumber(),
          `Commerce order payout (less 10% commission): ${orderId}`,
          { order_id: orderId, commission: commission.toNumber() },
        );
      }
    } catch (err) {
      this.logger.error(`Merchant credit failed for commerce order ${orderId}: ${err}`);
    }
  }

  async updateOrderStatus(
    merchantUserId: string,
    orderId: string,
    dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const merchant = await this.prisma.merchant.findUnique({ where: { user_id: merchantUserId } });
    if (!merchant) throw new NotFoundException('Merchant account not found');

    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.merchant_id !== merchant.id) {
      throw new ForbiddenException('Order does not belong to your merchant');
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { status: dto.status },
    });

    if (dto.status === OrderStatus.DELIVERED) {
      try {
        const merchantWallet = await this.paymentsService.getWallet(merchant.user_id);
        await this.paymentsService.creditWallet(
          merchantWallet.id,
          order.total_amount.toNumber(),
          `Order payout: ${order.id}`,
          { order_id: order.id, buyer_id: order.buyer_id },
        );
      } catch (err) {
        // Don't fail the status update — flag for manual reconciliation
        this.logger.error(`Merchant credit failed for order ${order.id}: ${err}`);
      }
    }

    return updated;
  }

  async getBuyerOrders(buyerId: string): Promise<Order[]> {
    return this.prisma.order.findMany({
      where: { buyer_id: buyerId },
      include: { items: { include: { product: true } }, merchant: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getMerchantOrders(merchantId: string, status?: OrderStatus): Promise<Order[]> {
    return this.prisma.order.findMany({
      where: {
        merchant_id: merchantId,
        ...(status ? { status } : {}),
      },
      include: { items: { include: { product: true } } },
      orderBy: { created_at: 'desc' },
    });
  }
}
