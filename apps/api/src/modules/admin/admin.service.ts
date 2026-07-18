import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverviewStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeRiders = await this.prisma.rider.count({
      where: { is_online: true },
    });

    const [foodOrders, commerceOrders] = await Promise.all([
      this.prisma.foodOrder.findMany({
        where: { created_at: { gte: today } },
        select: { total_amount: true },
      }),
      this.prisma.order.findMany({
        where: { created_at: { gte: today } },
        select: { total_amount: true },
      }),
    ]);

    const ordersToday = foodOrders.length + commerceOrders.length;
    
    const foodGMV = foodOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    const commerceGMV = commerceOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    
    // Revenue is 10% commission on orders for MVP simplicity
    const revenueToday = (foodGMV + commerceGMV) * 0.1;

    return {
      activeRiders,
      ordersToday,
      revenueToday,
    };
  }

  async getOrders() {
    const [foodOrders, commerceOrders] = await Promise.all([
      this.prisma.foodOrder.findMany({
        orderBy: { created_at: 'desc' },
        take: 50,
        include: { restaurant: true, customer: true }
      }),
      this.prisma.order.findMany({
        orderBy: { created_at: 'desc' },
        take: 50,
        include: { merchant: true, customer: true }
      }),
    ]);

    const mappedFood = foodOrders.map(o => ({
      id: o.id,
      vertical: 'CitiEats',
      merchant_name: o.restaurant.name,
      customer_phone: o.customer.phone,
      total_amount: o.total_amount,
      status: o.status,
      created_at: o.created_at,
    }));

    const mappedCommerce = commerceOrders.map(o => ({
      id: o.id,
      vertical: 'CitiMarket',
      merchant_name: o.merchant.name,
      customer_phone: o.customer.phone,
      total_amount: o.total_amount,
      status: o.status,
      created_at: o.created_at,
    }));

    return [...mappedFood, ...mappedCommerce]
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(0, 50);
  }
}
