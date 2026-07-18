import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getRestaurantByUserId(userId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { user_id: userId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  /** Today's summary: order count, revenue, avg order value, avg prep time */
  async getTodaySummary(userId: string) {
    const restaurant = await this.getRestaurantByUserId(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [agg, totalOrders, cancelledOrders] = await Promise.all([
      this.prisma.foodOrder.aggregate({
        where: {
          restaurant_id: restaurant.id,
          created_at: { gte: today },
          status: { not: 'CANCELLED' },
        },
        _sum: { total_amount: true, delivery_fee: true, discount_amount: true },
        _avg: { total_amount: true, estimated_time: true },
        _count: { id: true },
      }),
      this.prisma.foodOrder.count({
        where: { restaurant_id: restaurant.id, created_at: { gte: today } },
      }),
      this.prisma.foodOrder.count({
        where: {
          restaurant_id: restaurant.id,
          created_at: { gte: today },
          status: 'CANCELLED',
        },
      }),
    ]);

    return {
      date: today.toISOString().split('T')[0],
      total_orders: totalOrders,
      completed_orders: agg._count.id,
      cancelled_orders: cancelledOrders,
      total_revenue: agg._sum.total_amount ?? 0,
      total_delivery_fees: agg._sum.delivery_fee ?? 0,
      total_discounts: agg._sum.discount_amount ?? 0,
      avg_order_value: agg._avg.total_amount ?? 0,
      avg_prep_time_min: agg._avg.estimated_time ?? restaurant.prep_time_min,
    };
  }

  /** Trends for the last N days */
  async getTrends(userId: string, days: number = 7) {
    const restaurant = await this.getRestaurantByUserId(userId);
    const since = new Date();
    since.setDate(since.getDate() - days);
    since.setHours(0, 0, 0, 0);

    const orders = await this.prisma.foodOrder.findMany({
      where: {
        restaurant_id: restaurant.id,
        created_at: { gte: since },
        status: { not: 'CANCELLED' },
      },
      select: { created_at: true, total_amount: true, status: true },
    });

    const ratings = await this.prisma.foodRating.findMany({
      where: {
        restaurant_id: restaurant.id,
        created_at: { gte: since },
      },
      select: { rating: true, created_at: true },
    });

    // Group by day
    const dailyMap = new Map<string, { orders: number; revenue: number; ratings: number[] }>();
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      const key = d.toISOString().split('T')[0];
      dailyMap.set(key, { orders: 0, revenue: 0, ratings: [] });
    }

    for (const o of orders) {
      const key = o.created_at.toISOString().split('T')[0];
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.orders++;
        bucket.revenue += Number(o.total_amount);
      }
    }

    for (const r of ratings) {
      const key = r.created_at.toISOString().split('T')[0];
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.ratings.push(r.rating);
      }
    }

    const daily = Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      orders: data.orders,
      revenue: data.revenue,
      avg_rating: data.ratings.length > 0
        ? data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length
        : null,
    }));

    return {
      period_days: days,
      daily,
      totals: {
        orders: orders.length,
        revenue: orders.reduce((sum, o) => sum + Number(o.total_amount), 0),
        avg_rating: ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          : null,
        rating_count: ratings.length,
      },
    };
  }

  /** Top selling menu items */
  async getTopItems(userId: string, limit: number = 10) {
    const restaurant = await this.getRestaurantByUserId(userId);

    const topItems = await this.prisma.foodOrderItem.groupBy({
      by: ['menu_item_id'],
      where: { order: { restaurant_id: restaurant.id, status: { not: 'CANCELLED' } } },
      _sum: { quantity: true, subtotal: true },
      _count: { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const itemIds = topItems.map((t) => t.menu_item_id);
    const items = await this.prisma.menuItem.findMany({
      where: { id: { in: itemIds } },
      select: { id: true, name: true, price: true, image_url: true },
    });
    const itemMap = new Map(items.map((i) => [i.id, i]));

    return topItems.map((t, rank) => ({
      rank: rank + 1,
      ...itemMap.get(t.menu_item_id),
      total_quantity: t._sum.quantity,
      total_revenue: t._sum.subtotal,
      order_count: t._count.id,
    }));
  }

  /** Recent ratings */
  async getRecentRatings(userId: string, limit: number = 20) {
    const restaurant = await this.getRestaurantByUserId(userId);

    return this.prisma.foodRating.findMany({
      where: { restaurant_id: restaurant.id },
      orderBy: { created_at: 'desc' },
      take: limit,
      select: {
        id: true,
        rating: true,
        delivery_rating: true,
        comment: true,
        created_at: true,
        customer_id: true,
      },
    });
  }
}
