import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JobService } from './job.service';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { DispatchBus } from '../../platform/dispatch-bus';
import { PaymentsService } from '../../core/payments/payments.service';

const mockPrisma = {
  deliveryJob: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  rider: {
    findUnique: jest.fn(),
  },
};

const mockEventBus = { emit: jest.fn() };
const mockDispatchBus = { emit: jest.fn() };
const mockPayments = { getWallet: jest.fn(), creditWallet: jest.fn() };

describe('JobService', () => {
  let service: JobService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventBus, useValue: mockEventBus },
        { provide: DispatchBus, useValue: mockDispatchBus },
        { provide: PaymentsService, useValue: mockPayments },
      ],
    }).compile();

    service = module.get<JobService>(JobService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createJob', () => {
    it('creates a pending job with a default fee', async () => {
      mockPrisma.deliveryJob.create.mockResolvedValue({ id: 'job-1', status: 'PENDING' });

      const result = await service.createJob({
        source_module: 'food',
        source_order_id: 'order-1',
        pickup_address: 'Pickup',
        dropoff_address: 'Dropoff',
        customer_id: 'cust-1',
      });

      expect(result).toEqual({ id: 'job-1', status: 'PENDING' });
      expect(mockPrisma.deliveryJob.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PENDING', fee: 500 }),
        }),
      );
    });
  });

  describe('getJobById', () => {
    it('throws NotFoundException for an unknown job', async () => {
      mockPrisma.deliveryJob.findUnique.mockResolvedValue(null);

      await expect(service.getJobById('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('acceptJob', () => {
    it('throws NotFoundException when the rider is not registered', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue(null);

      await expect(service.acceptJob('user-1', 'job-1')).rejects.toThrow(NotFoundException);
    });

    it('rejects when the rider is offline', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({ id: 'rider-1', is_online: false });

      await expect(service.acceptJob('user-1', 'job-1')).rejects.toThrow(BadRequestException);
    });

    it('throws ConflictException when the job is already taken', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({
        id: 'rider-1',
        is_online: true,
        is_verified: true,
      });
      mockPrisma.deliveryJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'ASSIGNED',
        rider_id: 'rider-2',
      });

      await expect(service.acceptJob('user-1', 'job-1')).rejects.toThrow(ConflictException);
    });

    it('assigns a pending job to the rider', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({
        id: 'rider-1',
        is_online: true,
        is_verified: true,
      });
      mockPrisma.deliveryJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'PENDING',
        rider_id: null,
      });
      mockPrisma.deliveryJob.update.mockResolvedValue({ id: 'job-1', status: 'ASSIGNED' });

      const result = await service.acceptJob('user-1', 'job-1');

      expect(result.status).toBe('ASSIGNED');
      expect(mockPrisma.deliveryJob.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rider_id: 'rider-1', status: 'ASSIGNED' }),
        }),
      );
    });
  });

  describe('updateJobStatus', () => {
    it('throws ForbiddenException when the job is not assigned to the rider', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({ id: 'rider-1' });
      mockPrisma.deliveryJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'ASSIGNED',
        rider_id: 'rider-2',
      });

      await expect(
        service.updateJobStatus('user-1', 'job-1', { status: 'PICKED_UP' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects an invalid status transition', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({ id: 'rider-1' });
      mockPrisma.deliveryJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'PENDING',
        rider_id: 'rider-1',
      });

      await expect(
        service.updateJobStatus('user-1', 'job-1', { status: 'DELIVERED' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('pays the rider and notifies the source vertical on delivery', async () => {
      mockPrisma.rider.findUnique.mockResolvedValue({
        id: 'rider-1',
        user_id: 'user-1',
        district_id: 'yaba-lagos',
      });
      mockPrisma.deliveryJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'PICKED_UP',
        rider_id: 'rider-1',
      });
      mockPrisma.deliveryJob.update.mockResolvedValue({
        id: 'job-1',
        status: 'DELIVERED',
        source_module: 'food',
        source_order_id: 'order-1',
        fee: { toNumber: () => 500 },
      });
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1' });

      const result = await service.updateJobStatus('user-1', 'job-1', { status: 'DELIVERED' });

      expect(result.status).toBe('DELIVERED');
      expect(mockPayments.creditWallet).toHaveBeenCalledWith(
        'wallet-1',
        500,
        expect.any(String),
        expect.objectContaining({ job_id: 'job-1' }),
      );
      expect(mockDispatchBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'DELIVERY_JOB_COMPLETED', source_order_id: 'order-1' }),
      );
    });
  });

  describe('getCustomerJobs', () => {
    it('returns jobs for the given customer', async () => {
      mockPrisma.deliveryJob.findMany.mockResolvedValue([{ id: 'job-1' }]);

      const result = await service.getCustomerJobs('cust-1');

      expect(result).toEqual([{ id: 'job-1' }]);
      expect(mockPrisma.deliveryJob.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ customer_id: 'cust-1' }) }),
      );
    });
  });
});
