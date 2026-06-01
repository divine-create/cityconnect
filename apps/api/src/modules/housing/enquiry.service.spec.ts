import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EnquiryService } from './enquiry.service';
import { PrismaService } from './prisma.service';
import { LandlordService } from './landlord.service';

const mockPrisma = {
  property: { findUnique: jest.fn() },
  enquiry: {
    findFirst: jest.fn(),
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
  enquiryMessage: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
};

const mockLandlordService = { getLandlordByUserId: jest.fn() };

describe('EnquiryService', () => {
  let service: EnquiryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnquiryService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: LandlordService, useValue: mockLandlordService },
      ],
    }).compile();

    service = module.get<EnquiryService>(EnquiryService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createEnquiry', () => {
    it('throws NotFoundException when the property does not exist', async () => {
      mockPrisma.property.findUnique.mockResolvedValue(null);

      await expect(
        service.createEnquiry('tenant-1', { property_id: 'prop-1' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('reuses an open enquiry and posts the initial message', async () => {
      mockPrisma.property.findUnique.mockResolvedValue({ id: 'prop-1' });
      mockPrisma.enquiry.findFirst.mockResolvedValue({ id: 'enq-1' });

      const result = await service.createEnquiry('tenant-1', {
        property_id: 'prop-1',
        message: 'Is this still available?',
      });

      expect(result).toEqual({ id: 'enq-1' });
      expect(mockPrisma.enquiry.create).not.toHaveBeenCalled();
      expect(mockPrisma.enquiryMessage.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ enquiry_id: 'enq-1', sender_id: 'tenant-1' }),
        }),
      );
    });

    it('creates a new enquiry when none is open', async () => {
      mockPrisma.property.findUnique.mockResolvedValue({ id: 'prop-1' });
      mockPrisma.enquiry.findFirst.mockResolvedValue(null);
      mockPrisma.enquiry.create.mockResolvedValue({ id: 'enq-2' });

      const result = await service.createEnquiry('tenant-1', { property_id: 'prop-1' });

      expect(result).toEqual({ id: 'enq-2' });
      expect(mockPrisma.enquiry.create).toHaveBeenCalled();
      expect(mockPrisma.enquiryMessage.create).not.toHaveBeenCalled();
    });
  });

  describe('sendMessage', () => {
    it('throws NotFoundException for an unknown enquiry', async () => {
      mockPrisma.enquiry.findUnique.mockResolvedValue(null);

      await expect(
        service.sendMessage('user-1', 'enq-1', { body: 'Hello' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects a user who is neither the tenant nor the landlord', async () => {
      mockPrisma.enquiry.findUnique.mockResolvedValue({
        id: 'enq-1',
        tenant_id: 'tenant-1',
        property: { landlord: { user_id: 'owner-1' } },
      });

      await expect(
        service.sendMessage('stranger', 'enq-1', { body: 'Hello' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('lets the tenant post a message', async () => {
      mockPrisma.enquiry.findUnique.mockResolvedValue({
        id: 'enq-1',
        tenant_id: 'tenant-1',
        property: { landlord: { user_id: 'owner-1' } },
      });
      mockPrisma.enquiryMessage.create.mockResolvedValue({ id: 'msg-1' });

      const result = await service.sendMessage('tenant-1', 'enq-1', { body: 'Hello' });

      expect(result).toEqual({ id: 'msg-1' });
    });
  });

  describe('getLandlordEnquiries', () => {
    it('returns enquiries scoped to the landlord properties', async () => {
      mockLandlordService.getLandlordByUserId.mockResolvedValue({ id: 'll-1' });
      mockPrisma.enquiry.findMany.mockResolvedValue([{ id: 'enq-1' }]);

      const result = await service.getLandlordEnquiries('user-1');

      expect(result).toEqual([{ id: 'enq-1' }]);
      expect(mockPrisma.enquiry.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ property: { landlord_id: 'll-1' } }),
        }),
      );
    });
  });
});
