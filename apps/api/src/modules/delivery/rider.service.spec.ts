import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RiderService } from './rider.service';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';

jest.mock('ioredis', () => ({
  Redis: jest.fn().mockImplementation(() => ({
    set: jest.fn(),
    get: jest.fn(),
  })),
}));

const mockPrisma = {
  rider: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  deliveryJob: {
    count: jest.fn(),
  },
};

const mockEventBus = { emit: jest.fn() };
const mockConfig = { get: jest.fn().mockReturnValue('redis://localhost:6379') };

describe('RiderService', () => {
  let service: RiderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RiderService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventBus, useValue: mockEventBus },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<RiderService>(RiderService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('registerRider', () => {
    it('returns the existing rider when already registered', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({ id: 'rider-1', user_id: 'user-1' });

      const result = await service.registerRider('user-1', {
        name: 'Tunde',
        phone: '+2348012345678',
        district_id: 'yaba-lagos',
      });

      expect(result).toEqual({ id: 'rider-1', user_id: 'user-1' });
      expect(mockPrisma.rider.create).not.toHaveBeenCalled();
    });

    it('creates a rider when none exists', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue(null);
      mockPrisma.rider.create.mockResolvedValue({ id: 'rider-2', user_id: 'user-1' });

      const result = await service.registerRider('user-1', {
        name: 'Tunde',
        phone: '+2348012345678',
        district_id: 'yaba-lagos',
      });

      expect(result).toEqual({ id: 'rider-2', user_id: 'user-1' });
      expect(mockPrisma.rider.create).toHaveBeenCalled();
    });
  });

  describe('getRiderByUserId', () => {
    it('throws NotFoundException when the rider does not exist', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue(null);

      await expect(service.getRiderByUserId('user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateRiderStatus', () => {
    it('sets the rider online and emits a delivery-active event', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({
        id: 'rider-1',
        district_id: 'yaba-lagos',
      });
      mockPrisma.rider.update.mockResolvedValue({ id: 'rider-1', is_online: true });

      const result = await service.updateRiderStatus('user-1', { is_online: true });

      expect(result.is_online).toBe(true);
      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'AREA_DELIVERY_ACTIVE', district_id: 'yaba-lagos' }),
      );
    });

    it('does not emit when the rider goes offline', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({ id: 'rider-1', district_id: 'yaba-lagos' });
      mockPrisma.rider.update.mockResolvedValue({ id: 'rider-1', is_online: false });

      await service.updateRiderStatus('user-1', { is_online: false });

      expect(mockEventBus.emit).not.toHaveBeenCalled();
    });
  });

  describe('getRiderStats', () => {
    it('returns delivery counts for the rider', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({
        id: 'rider-1',
        is_online: true,
        is_verified: true,
      });
      mockPrisma.deliveryJob.count.mockResolvedValueOnce(10).mockResolvedValueOnce(3);

      const result = await service.getRiderStats('user-1');

      expect(result).toEqual({
        total_deliveries: 10,
        today_deliveries: 3,
        is_online: true,
        is_verified: true,
      });
    });
  });
});
