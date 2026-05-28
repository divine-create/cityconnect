import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { MerchantService } from './merchant.service';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';

const mockPrisma = {
  merchant: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
};

const mockEventBus = {
  emit: jest.fn().mockResolvedValue(undefined),
};

describe('MerchantService', () => {
  let service: MerchantService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MerchantService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventBus, useValue: mockEventBus },
      ],
    }).compile();

    service = module.get<MerchantService>(MerchantService);
  });

  const baseDto = {
    name: 'Yaba Supermart',
    category: 'SUPERMARKET' as any,
    address: '14 Herbert Macaulay Way',
    district_id: 'yaba-lagos',
  };

  describe('onboardMerchant', () => {
    it('creates merchant linked to userId', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(null);
      const created = { id: 'merch-1', user_id: 'user-1', ...baseDto, is_open: false };
      mockPrisma.merchant.create.mockResolvedValue(created);

      const result = await service.onboardMerchant('user-1', baseDto);

      expect(mockPrisma.merchant.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ user_id: 'user-1', name: baseDto.name }),
        }),
      );
      expect(result.user_id).toBe('user-1');
    });

    it('emits STORE_NOW_OPEN when is_open is true', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(null);
      const created = {
        id: 'merch-1',
        user_id: 'user-1',
        ...baseDto,
        is_open: true,
        name: 'Yaba Supermart',
        district_id: 'yaba-lagos',
      };
      mockPrisma.merchant.create.mockResolvedValue(created);

      await service.onboardMerchant('user-1', { ...baseDto, is_open: true });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'STORE_NOW_OPEN', merchant_id: 'merch-1' }),
      );
    });

    it('does not emit STORE_NOW_OPEN when is_open is false', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(null);
      mockPrisma.merchant.create.mockResolvedValue({ id: 'merch-1', ...baseDto, is_open: false });

      await service.onboardMerchant('user-1', baseDto);

      expect(mockEventBus.emit).not.toHaveBeenCalled();
    });

    it('throws ConflictException if merchant already exists for user', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(service.onboardMerchant('user-1', baseDto)).rejects.toThrow(ConflictException);
      expect(mockPrisma.merchant.create).not.toHaveBeenCalled();
    });
  });

  describe('updateMerchant', () => {
    const existingMerchant = {
      id: 'merch-1',
      user_id: 'user-1',
      name: 'Yaba Supermart',
      is_open: false,
      district_id: 'yaba-lagos',
    };

    it('throws NotFoundException if merchant does not belong to user', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(null);

      await expect(service.updateMerchant('user-1', { is_open: true })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('emits STORE_NOW_OPEN when is_open changes from false to true', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(existingMerchant);
      mockPrisma.merchant.update.mockResolvedValue({ ...existingMerchant, is_open: true });

      await service.updateMerchant('user-1', { is_open: true });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'STORE_NOW_OPEN' }),
      );
    });

    it('does not emit STORE_NOW_OPEN when merchant was already open', async () => {
      const alreadyOpen = { ...existingMerchant, is_open: true };
      mockPrisma.merchant.findUnique.mockResolvedValue(alreadyOpen);
      mockPrisma.merchant.update.mockResolvedValue(alreadyOpen);

      await service.updateMerchant('user-1', { name: 'New Name' });

      expect(mockEventBus.emit).not.toHaveBeenCalled();
    });

    it('emits FLASH_SALE_STARTED when flash_sale_pct is provided', async () => {
      mockPrisma.merchant.findUnique.mockResolvedValue(existingMerchant);
      mockPrisma.merchant.update.mockResolvedValue(existingMerchant);

      await service.updateMerchant('user-1', { flash_sale_pct: 20 });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'FLASH_SALE_STARTED', discount_pct: 20 }),
      );
    });
  });

  describe('getDistrictMerchants', () => {
    it('returns only active merchants in district', async () => {
      const merchants = [
        { id: 'merch-1', district_id: 'yaba-lagos', is_active: true, is_open: true, name: 'A' },
        { id: 'merch-2', district_id: 'yaba-lagos', is_active: true, is_open: false, name: 'B' },
      ];
      mockPrisma.merchant.findMany.mockResolvedValue(merchants);

      const result = await service.getDistrictMerchants('yaba-lagos');

      expect(mockPrisma.merchant.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ district_id: 'yaba-lagos', is_active: true }),
        }),
      );
      expect(result).toHaveLength(2);
    });

    it('applies category filter when provided', async () => {
      mockPrisma.merchant.findMany.mockResolvedValue([]);

      await service.getDistrictMerchants('yaba-lagos', 'PHARMACY' as any);

      expect(mockPrisma.merchant.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'PHARMACY' }),
        }),
      );
    });
  });
});
