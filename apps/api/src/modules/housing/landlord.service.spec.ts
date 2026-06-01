import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { LandlordService } from './landlord.service';
import { PrismaService } from './prisma.service';

const mockPrisma = {
  landlord: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

describe('LandlordService', () => {
  let service: LandlordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LandlordService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<LandlordService>(LandlordService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onboardLandlord', () => {
    it('returns the existing landlord when already onboarded', async () => {
      mockPrisma.landlord.findUnique.mockResolvedValue({ id: 'll-1', user_id: 'user-1' });

      const result = await service.onboardLandlord('user-1', { business_name: 'Acme Homes' });

      expect(result).toEqual({ id: 'll-1', user_id: 'user-1' });
      expect(mockPrisma.landlord.create).not.toHaveBeenCalled();
    });

    it('creates a landlord when none exists', async () => {
      mockPrisma.landlord.findUnique.mockResolvedValue(null);
      mockPrisma.landlord.create.mockResolvedValue({ id: 'll-2', user_id: 'user-1' });

      const result = await service.onboardLandlord('user-1', { business_name: 'Acme Homes' });

      expect(result).toEqual({ id: 'll-2', user_id: 'user-1' });
      expect(mockPrisma.landlord.create).toHaveBeenCalledWith({
        data: { user_id: 'user-1', business_name: 'Acme Homes' },
      });
    });
  });

  describe('getLandlordByUserId', () => {
    it('throws NotFoundException when the user is not a landlord', async () => {
      mockPrisma.landlord.findUnique.mockResolvedValue(null);

      await expect(service.getLandlordByUserId('user-1')).rejects.toThrow(NotFoundException);
    });

    it('returns the landlord when it exists', async () => {
      mockPrisma.landlord.findUnique.mockResolvedValue({ id: 'll-1' });

      await expect(service.getLandlordByUserId('user-1')).resolves.toEqual({ id: 'll-1' });
    });
  });
});
