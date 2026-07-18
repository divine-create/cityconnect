import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { FoodOrderService } from './food-order.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { EventBus } from '../../platform/event-bus';
import { DispatchBus } from '../../platform/dispatch-bus';
import { PromoService } from './promo.service';

describe('FoodOrderService', () => {
  let service: FoodOrderService;

  const mockPrisma: any = {
    restaurant: { findUnique: jest.fn() },
    foodOrder: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
    },
    foodOrderItem: { findMany: jest.fn(), groupBy: jest.fn() },
    menuItem: { findMany: jest.fn() },
    orderUpdate: { create: jest.fn() },
    $transaction: jest.fn((fns: any) => {
      if (typeof fns === 'function') return fns(mockPrisma);
      return Promise.all(fns);
    }),
  };
  const mockPayments = {
    getWallet: jest.fn(),
    creditWallet: jest.fn(),
    debitWallet: jest.fn(),
  };
  const mockEventBus = { emit: jest.fn() };
  const mockDispatchBus = { emit: jest.fn() };
  const mockPromoService = { validatePromo: jest.fn() };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        FoodOrderService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaymentsService, useValue: mockPayments },
        { provide: EventBus, useValue: mockEventBus },
        { provide: DispatchBus, useValue: mockDispatchBus },
        { provide: PromoService, useValue: mockPromoService },
      ],
    }).compile();
    service = moduleRef.get(FoodOrderService);
    jest.clearAllMocks();
  });

  describe('updateFoodOrderStatus', () => {
    const restaurant = { id: 'rest-1', user_id: 'owner-1' };

    it('refunds the customer when an order is rejected', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(restaurant);
      mockPrisma.foodOrder.findUnique.mockResolvedValue({
        id: 'order-1', restaurant_id: 'rest-1', customer_id: 'cust-1', status: 'PENDING', total_amount: new Prisma.Decimal(3000),
      });
      mockPrisma.foodOrder.update.mockResolvedValue({ id: 'order-1', status: 'CANCELLED' });
      mockPrisma.orderUpdate.create.mockResolvedValue({});
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-cust' });

      await service.updateFoodOrderStatus('owner-1', 'order-1', { status: 'CANCELLED' as any, reason: 'Out of ingredients' });

      expect(mockPrisma.orderUpdate.create).toHaveBeenCalled();
      expect(mockPayments.getWallet).toHaveBeenCalledWith('cust-1');
      expect(mockPayments.creditWallet).toHaveBeenCalledWith('wallet-cust', 3000, expect.stringContaining('Refund'), expect.objectContaining({ order_id: 'order-1' }));
    });

    it('does not refund on a normal status advance', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(restaurant);
      mockPrisma.foodOrder.findUnique.mockResolvedValue({
        id: 'order-1', restaurant_id: 'rest-1', customer_id: 'cust-1', status: 'PENDING', total_amount: new Prisma.Decimal(3000),
      });
      mockPrisma.foodOrder.update.mockResolvedValue({ id: 'order-1', status: 'CONFIRMED' });
      mockPrisma.orderUpdate.create.mockResolvedValue({});

      await service.updateFoodOrderStatus('owner-1', 'order-1', { status: 'CONFIRMED' as any });

      expect(mockPayments.creditWallet).not.toHaveBeenCalled();
      expect(mockPrisma.orderUpdate.create).toHaveBeenCalled();
    });

    it('rejects updating an already-delivered order', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(restaurant);
      mockPrisma.foodOrder.findUnique.mockResolvedValue({
        id: 'order-1', restaurant_id: 'rest-1', status: 'DELIVERED', total_amount: new Prisma.Decimal(3000),
      });

      await expect(service.updateFoodOrderStatus('owner-1', 'order-1', { status: 'CANCELLED' as any })).rejects.toBeInstanceOf(BadRequestException);
      expect(mockPrisma.foodOrder.update).not.toHaveBeenCalled();
    });
  });

  describe('getRestaurantOrderHistory', () => {
    it('returns paginated order history', async () => {
      mockPrisma.foodOrder.findMany.mockResolvedValue([]);
      mockPrisma.foodOrder.count.mockResolvedValue(0);
      const result = await service.getRestaurantOrderHistory('rest-1', { page: 1, limit: 10 });
      expect(result).toEqual({ data: [], meta: { page: 1, limit: 10, total: 0, pages: 0 } });
    });
  });

  describe('createFoodOrder guards', () => {
    it('rejects orders when the restaurant is closed', async () => {
      mockPrisma.menuItem.findMany.mockResolvedValue([
        { id: 'mi-1', restaurant_id: 'rest-1', price: new Prisma.Decimal(1000), restaurant: { id: 'rest-1', is_open: false, paused_until: null } },
      ]);
      await expect(service.createFoodOrder('cust-1', { restaurant_id: 'rest-1', items: [{ menu_item_id: 'mi-1', quantity: 1 }] })).rejects.toThrow(/closed/i);
    });

    it('rejects orders while the restaurant is paused', async () => {
      const future = new Date(Date.now() + 30 * 60_000);
      mockPrisma.menuItem.findMany.mockResolvedValue([
        { id: 'mi-1', restaurant_id: 'rest-1', price: new Prisma.Decimal(1000), restaurant: { id: 'rest-1', is_open: true, paused_until: future } },
      ]);
      await expect(service.createFoodOrder('cust-1', { restaurant_id: 'rest-1', items: [{ menu_item_id: 'mi-1', quantity: 1 }] })).rejects.toThrow(/not accepting/i);
    });
  });
});
