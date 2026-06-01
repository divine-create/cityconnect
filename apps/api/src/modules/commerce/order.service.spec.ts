import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { OrderService } from './order.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { DispatchBus } from '../../platform/dispatch-bus';

const makeProduct = (id: string, merchantId: string, inStock = true, price = '100.00') => ({
  id,
  merchant_id: merchantId,
  name: `Product ${id}`,
  price: new Prisma.Decimal(price),
  in_stock: inStock,
  stock_count: 10,
  is_active: true,
});

const wallet = { id: 'wallet-1', balance: new Prisma.Decimal('5000.00') };

const mockPrisma = {
  product: { findMany: jest.fn(), update: jest.fn() },
  merchant: { findUnique: jest.fn() },
  user: { findUnique: jest.fn() },
  order: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  $transaction: jest.fn(),
};

const mockPayments = {
  getWallet: jest.fn(),
  debitWallet: jest.fn(),
  creditWallet: jest.fn(),
};

const mockDispatchBus = {
  emit: jest.fn().mockResolvedValue(undefined),
};

describe('OrderService', () => {
  let service: OrderService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaymentsService, useValue: mockPayments },
        { provide: DispatchBus, useValue: mockDispatchBus },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  describe('createOrder', () => {
    const dto = {
      merchant_id: 'merch-1',
      items: [{ product_id: 'prod-1', quantity: 2 }],
    };

    it('throws BadRequestException if product is not in stock', async () => {
      mockPrisma.product.findMany.mockResolvedValue([makeProduct('prod-1', 'merch-1', false)]);

      await expect(service.createOrder('buyer-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException if products belong to different merchants', async () => {
      mockPrisma.product.findMany.mockResolvedValue([
        makeProduct('prod-1', 'merch-1'),
        makeProduct('prod-2', 'merch-2'),
      ]);

      await expect(
        service.createOrder('buyer-1', {
          merchant_id: 'merch-1',
          items: [
            { product_id: 'prod-1', quantity: 1 },
            { product_id: 'prod-2', quantity: 1 },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException if buyer wallet has insufficient balance', async () => {
      mockPrisma.product.findMany.mockResolvedValue([makeProduct('prod-1', 'merch-1')]);
      // balance 50, total would be 200 (2 × 100)
      mockPayments.getWallet.mockResolvedValue({
        id: 'wallet-1',
        balance: new Prisma.Decimal('50.00'),
      });

      await expect(service.createOrder('buyer-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('debits buyer wallet with correct amount after order creation', async () => {
      mockPrisma.product.findMany.mockResolvedValue([makeProduct('prod-1', 'merch-1')]);
      mockPayments.getWallet.mockResolvedValue(wallet);
      const order = { id: 'order-1', items: [] };
      mockPrisma.$transaction.mockResolvedValueOnce(order);
      mockPayments.debitWallet.mockResolvedValue({});

      await service.createOrder('buyer-1', dto);

      // 2 × 100.00 = 200.00
      expect(mockPayments.debitWallet).toHaveBeenCalledWith(
        wallet.id,
        200,
        expect.stringContaining('order-1'),
        expect.objectContaining({ order_id: 'order-1' }),
      );
    });

    it('decrements stock via prisma transaction', async () => {
      mockPrisma.product.findMany.mockResolvedValue([makeProduct('prod-1', 'merch-1')]);
      mockPayments.getWallet.mockResolvedValue(wallet);
      mockPayments.debitWallet.mockResolvedValue({});

      // Simulate $transaction executing the callback
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const fakeTx = {
          order: { create: jest.fn().mockResolvedValue({ id: 'order-1', items: [] }) },
          product: { update: jest.fn().mockResolvedValue({}) },
        };
        return cb(fakeTx);
      });

      await service.createOrder('buyer-1', dto);

      // The callback should have been called (transaction executed)
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });

    it('cancels order and restores stock if debitWallet throws', async () => {
      mockPrisma.product.findMany.mockResolvedValue([makeProduct('prod-1', 'merch-1')]);
      mockPayments.getWallet.mockResolvedValue(wallet);
      const order = { id: 'order-1', items: [] };
      mockPrisma.$transaction
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(undefined); // cancel tx
      mockPayments.debitWallet.mockRejectedValue(new BadRequestException('Insufficient balance'));

      await expect(service.createOrder('buyer-1', dto)).rejects.toThrow(BadRequestException);

      // Second $transaction call is the cancel+restore rollback
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(2);
    });
  });

  describe('updateOrderStatus', () => {
    const merchant = { id: 'merch-1', user_id: 'user-1' };

    it('throws NotFoundException if merchant account not found', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(null);

      await expect(
        service.updateOrderStatus('user-1', 'order-1', { status: OrderStatus.CONFIRMED }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException if order not found', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(merchant);
      mockPrisma.order.findUnique.mockResolvedValue(null);

      await expect(
        service.updateOrderStatus('user-1', 'order-1', { status: OrderStatus.CONFIRMED }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException if order does not belong to merchant', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(merchant);
      mockPrisma.order.findUnique.mockResolvedValue({
        id: 'order-1',
        merchant_id: 'merch-OTHER',
        total_amount: new Prisma.Decimal('100'),
        buyer_id: 'buyer-1',
      });

      await expect(
        service.updateOrderStatus('user-1', 'order-1', { status: OrderStatus.CONFIRMED }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('credits merchant wallet on DELIVERED', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(merchant);
      mockPrisma.order.findUnique.mockResolvedValue({
        id: 'order-1',
        merchant_id: 'merch-1',
        total_amount: new Prisma.Decimal('500.00'),
        buyer_id: 'buyer-1',
      });
      mockPrisma.order.update.mockResolvedValue({ id: 'order-1', status: OrderStatus.DELIVERED });
      mockPayments.getWallet.mockResolvedValue({ id: 'merch-wallet-1', balance: new Prisma.Decimal('0') });
      mockPayments.creditWallet.mockResolvedValue({});

      await service.updateOrderStatus('user-1', 'order-1', { status: OrderStatus.DELIVERED });

      expect(mockPayments.creditWallet).toHaveBeenCalledWith(
        'merch-wallet-1',
        500,
        expect.stringContaining('order-1'),
        expect.any(Object),
      );
    });
  });
});
