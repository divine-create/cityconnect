import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PropertyService } from './property.service';
import { PrismaService } from './prisma.service';
import { LandlordService } from './landlord.service';
import { EventBus } from '../../platform/event-bus';

const mockPrisma = {
  property: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockLandlordService = { getLandlordByUserId: jest.fn() };
const mockEventBus = { emit: jest.fn() };

const validDto = {
  title: 'Cosy 2-bed flat',
  description: 'Nice place',
  type: 'APARTMENT',
  rent_amount: 500000,
  rooms: 2,
  address: '12 Herbert Macaulay',
  district_id: 'yaba-lagos',
};

describe('PropertyService', () => {
  let service: PropertyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertyService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: LandlordService, useValue: mockLandlordService },
        { provide: EventBus, useValue: mockEventBus },
      ],
    }).compile();

    service = module.get<PropertyService>(PropertyService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createProperty', () => {
    it('creates a property and emits PROPERTY_LISTED', async () => {
      mockLandlordService.getLandlordByUserId.mockResolvedValue({ id: 'll-1' });
      mockPrisma.property.create.mockResolvedValue({
        id: 'prop-1',
        title: 'Cosy 2-bed flat',
        rent_amount: 500000,
        rooms: 2,
        district_id: 'yaba-lagos',
      });

      const result = await service.createProperty('user-1', validDto);

      expect(result.id).toBe('prop-1');
      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'PROPERTY_LISTED', property_id: 'prop-1' }),
      );
    });

    it('propagates NotFoundException when the user is not a landlord', async () => {
      mockLandlordService.getLandlordByUserId.mockRejectedValue(new NotFoundException());

      await expect(service.createProperty('user-1', validDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getPropertyById', () => {
    it('throws NotFoundException for an unknown property', async () => {
      mockPrisma.property.findUnique.mockResolvedValue(null);

      await expect(service.getPropertyById('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getDistrictProperties', () => {
    it('returns active, available properties for a district', async () => {
      mockPrisma.property.findMany.mockResolvedValue([{ id: 'prop-1' }]);

      const result = await service.getDistrictProperties('yaba-lagos');

      expect(result).toEqual([{ id: 'prop-1' }]);
      expect(mockPrisma.property.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            district_id: 'yaba-lagos',
            is_active: true,
            is_available: true,
          }),
        }),
      );
    });
  });

  describe('updateProperty', () => {
    it('rejects updating a property that belongs to another landlord', async () => {
      mockLandlordService.getLandlordByUserId.mockResolvedValue({ id: 'll-1' });
      mockPrisma.property.findUnique.mockResolvedValue({ id: 'prop-1', landlord_id: 'll-2' });

      await expect(
        service.updateProperty('user-1', 'prop-1', { title: 'New title' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
