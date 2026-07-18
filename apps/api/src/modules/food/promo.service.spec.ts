import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PromoService } from './promo.service';
import { PrismaService } from './prisma.service';

describe('PromoService', () => {
  let service: PromoService;

  const mockPrisma = {
    restaurant: { findUnique: jest.fn() },
    promoCode: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        PromoService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = moduleRef.get(PromoService);
    jest.clearAllMocks();
  });

  describe('createPromo', () => {
    it('creates a promo code', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue({ id: 'rest-1', user_id: 'user-1' });
      mockPrisma.promoCode.findUnique.mockResolvedValue(null);
      mockPrisma.promoCode.create.mockResolvedValue({ id: 'promo-1', code: 'WELCOME20' });

      const result = await service.createPromo('user-1', {
        code: 'welcome20',
        discount_type: 'PERCENT' as any,
        discount_value: 20,
      });

      expect(result.code).toBe('WELCOME20');
      expect(mockPrisma.promoCode.create).toHaveBeenCalled();
    });

    it('rejects duplicate promo codes', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue({ id: 'rest-1', user_id: 'user-1' });
      mockPrisma.promoCode.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.createPromo('user-1', {
          code: 'WELCOME20',
          discount_type: 'PERCENT' as any,
          discount_value: 20,
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('rejects percent discount > 100', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue({ id: 'rest-1', user_id: 'user-1' });
      mockPrisma.promoCode.findUnique.mockResolvedValue(null);

      await expect(
        service.createPromo('user-1', {
          code: 'X',
          discount_type: 'PERCENT' as any,
          discount_value: 150,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('validatePromo', () => {
    it('returns discount for a valid promo', async () => {
      mockPrisma.promoCode.findUnique.mockResolvedValue({
        id: 'promo-1',
        code: 'WELCOME20',
        is_active: true,
        discount_type: 'PERCENT',
        discount_value: 20,
        min_order: 0,
        max_uses: null,
        used_count: 0,
        valid_from: new Date('2020-01-01'),
        valid_until: null,
      });

      const result = await service.validatePromo('rest-1', 'WELCOME20', 5000);
      expect(result.discount_amount).toBe(1000); // 20% of 5000
    });

    it('throws for expired promo', async () => {
      mockPrisma.promoCode.findUnique.mockResolvedValue({
        id: 'promo-1',
        code: 'OLD',
        is_active: true,
        discount_type: 'PERCENT',
        discount_value: 10,
        min_order: 0,
        max_uses: null,
        used_count: 0,
        valid_from: new Date('2020-01-01'),
        valid_until: new Date('2020-02-01'),
      });

      await expect(service.validatePromo('rest-1', 'OLD', 5000)).rejects.toThrow(/expired/i);
    });

    it('throws when usage limit reached', async () => {
      mockPrisma.promoCode.findUnique.mockResolvedValue({
        id: 'promo-1',
        code: 'LIMITED',
        is_active: true,
        discount_type: 'FLAT',
        discount_value: 500,
        min_order: 0,
        max_uses: 10,
        used_count: 10,
        valid_from: new Date('2020-01-01'),
        valid_until: null,
      });

      await expect(service.validatePromo('rest-1', 'LIMITED', 5000)).rejects.toThrow(/limit reached/i);
    });

    it('throws for minimum order not met', async () => {
      mockPrisma.promoCode.findUnique.mockResolvedValue({
        id: 'promo-1',
        code: 'MINORDER',
        is_active: true,
        discount_type: 'PERCENT',
        discount_value: 10,
        min_order: 5000,
        max_uses: null,
        used_count: 0,
        valid_from: new Date('2020-01-01'),
        valid_until: null,
      });

      await expect(service.validatePromo('rest-1', 'MINORDER', 2000)).rejects.toThrow(/Minimum order/);
    });
  });
});
