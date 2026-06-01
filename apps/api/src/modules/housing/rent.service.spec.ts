import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RentService } from './rent.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';

const mockPrisma = {
  tenancy: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
  },
  rentPayment: {
    findFirst: jest.fn(),
    create: jest.fn(),
  },
};

const mockPayments = { getWallet: jest.fn(), debitWallet: jest.fn() };

const validDto = { tenancy_id: '123e4567-e89b-12d3-a456-426614174000', month: '2026-06' };

describe('RentService', () => {
  let service: RentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaymentsService, useValue: mockPayments },
      ],
    }).compile();

    service = module.get<RentService>(RentService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('payRent', () => {
    it('throws NotFoundException when the tenancy does not belong to the tenant', async () => {
      mockPrisma.tenancy.findFirst.mockResolvedValue(null);

      await expect(service.payRent('tenant-1', validDto)).rejects.toThrow(NotFoundException);
    });

    it('throws ConflictException when rent for the month was already paid', async () => {
      mockPrisma.tenancy.findFirst.mockResolvedValue({ id: validDto.tenancy_id, monthly_rent: 500000 });
      mockPrisma.rentPayment.findFirst.mockResolvedValue({ id: 'pay-existing' });

      await expect(service.payRent('tenant-1', validDto)).rejects.toThrow(ConflictException);
      expect(mockPayments.debitWallet).not.toHaveBeenCalled();
    });

    it('debits the wallet and records the payment', async () => {
      mockPrisma.tenancy.findFirst.mockResolvedValue({ id: validDto.tenancy_id, monthly_rent: 500000 });
      mockPrisma.rentPayment.findFirst.mockResolvedValue(null);
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1' });
      mockPrisma.rentPayment.create.mockResolvedValue({ id: 'pay-1', month: '2026-06' });

      const result = await service.payRent('tenant-1', validDto);

      expect(result).toEqual({ id: 'pay-1', month: '2026-06' });
      expect(mockPayments.debitWallet).toHaveBeenCalledWith(
        'wallet-1',
        500000,
        expect.any(String),
        expect.objectContaining({ tenancy_id: validDto.tenancy_id, month: '2026-06' }),
      );
    });
  });

  describe('getTenancyByTenant', () => {
    it('returns active tenancies for the tenant', async () => {
      mockPrisma.tenancy.findMany.mockResolvedValue([{ id: 'ten-1' }]);

      const result = await service.getTenancyByTenant('tenant-1');

      expect(result).toEqual([{ id: 'ten-1' }]);
      expect(mockPrisma.tenancy.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ tenant_id: 'tenant-1', status: 'ACTIVE' }),
        }),
      );
    });
  });
});
