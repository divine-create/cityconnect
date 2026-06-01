import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AppointmentStatus, Prisma } from '@prisma/client';
import { AppointmentService } from './appointment.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';

const mockPrisma = {
  availabilitySlot: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  appointment: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  clinic: {
    findUnique: jest.fn(),
  },
  $transaction: jest.fn(),
};

const mockPayments = {
  getWallet: jest.fn(),
  debitWallet: jest.fn(),
  creditWallet: jest.fn(),
};

describe('AppointmentService', () => {
  let service: AppointmentService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaymentsService, useValue: mockPayments },
      ],
    }).compile();

    service = module.get<AppointmentService>(AppointmentService);
  });

  describe('bookAppointment', () => {
    const dto = { doctor_id: 'doc-1', slot_id: 'slot-1', reason: 'Checkup', fee: 5000 };

    const makeSlot = (overrides: any = {}) => ({
      id: 'slot-1',
      doctor_id: 'doc-1',
      is_booked: false,
      doctor: { clinic_id: 'clinic-1', clinic: { id: 'clinic-1' } },
      ...overrides,
    });

    it('throws NotFoundException when slot not found', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(null);

      await expect(service.bookAppointment('patient-1', dto)).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when slot already booked', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot({ is_booked: true }));

      await expect(service.bookAppointment('patient-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when slot belongs to another doctor', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot({ doctor_id: 'doc-OTHER' }));

      await expect(service.bookAppointment('patient-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when wallet balance is insufficient for a paid booking', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot());
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1', balance: new Prisma.Decimal('100.00') });

      await expect(service.bookAppointment('patient-1', dto)).rejects.toThrow(BadRequestException);
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('books the appointment and debits the wallet for a paid booking', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot());
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1', balance: new Prisma.Decimal('10000.00') });
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          availabilitySlot: { update: jest.fn().mockResolvedValue({}) },
          appointment: { create: jest.fn().mockResolvedValue({ id: 'appt-1' }) },
        };
        return cb(tx);
      });
      mockPayments.debitWallet.mockResolvedValue({});

      const result = await service.bookAppointment('patient-1', dto);

      expect(mockPayments.debitWallet).toHaveBeenCalledWith(
        'wallet-1',
        5000,
        expect.stringContaining('appt-1'),
        expect.objectContaining({ appointment_id: 'appt-1', doctor_id: 'doc-1' }),
      );
      expect(result).toEqual({ id: 'appt-1' });
    });

    it('does not touch wallet for a free booking', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot());
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          availabilitySlot: { update: jest.fn().mockResolvedValue({}) },
          appointment: { create: jest.fn().mockResolvedValue({ id: 'appt-1' }) },
        };
        return cb(tx);
      });

      await service.bookAppointment('patient-1', { doctor_id: 'doc-1', slot_id: 'slot-1' });

      expect(mockPayments.getWallet).not.toHaveBeenCalled();
      expect(mockPayments.debitWallet).not.toHaveBeenCalled();
    });

    it('rolls back the appointment when wallet debit fails', async () => {
      mockPrisma.availabilitySlot.findUnique.mockResolvedValue(makeSlot());
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1', balance: new Prisma.Decimal('10000.00') });
      // first $transaction creates the appointment, second is the rollback
      mockPrisma.$transaction
        .mockImplementationOnce(async (cb: any) => {
          const tx = {
            availabilitySlot: { update: jest.fn().mockResolvedValue({}) },
            appointment: { create: jest.fn().mockResolvedValue({ id: 'appt-1' }) },
          };
          return cb(tx);
        })
        .mockImplementationOnce(async (cb: any) => {
          const tx = {
            appointment: { update: jest.fn().mockResolvedValue({}) },
            availabilitySlot: { update: jest.fn().mockResolvedValue({}) },
          };
          return cb(tx);
        });
      mockPayments.debitWallet.mockRejectedValue(new BadRequestException('Insufficient balance'));

      await expect(service.bookAppointment('patient-1', dto)).rejects.toThrow(BadRequestException);
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(2);
    });
  });

  describe('updateAppointmentStatus', () => {
    const clinic = { id: 'clinic-1', user_id: 'user-1' };

    it('throws NotFoundException when clinic not found', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(
        service.updateAppointmentStatus('user-1', 'appt-1', { status: AppointmentStatus.CONFIRMED }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when appointment not found', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);
      mockPrisma.appointment.findUnique.mockResolvedValue(null);

      await expect(
        service.updateAppointmentStatus('user-1', 'appt-1', { status: AppointmentStatus.CONFIRMED }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when appointment belongs to another clinic', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);
      mockPrisma.appointment.findUnique.mockResolvedValue({
        id: 'appt-1',
        clinic_id: 'clinic-OTHER',
        fee: new Prisma.Decimal('0'),
      });

      await expect(
        service.updateAppointmentStatus('user-1', 'appt-1', { status: AppointmentStatus.CONFIRMED }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('credits clinic wallet when a paid appointment is COMPLETED', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);
      mockPrisma.appointment.findUnique.mockResolvedValue({
        id: 'appt-1',
        clinic_id: 'clinic-1',
        patient_id: 'patient-1',
        fee: new Prisma.Decimal('5000.00'),
      });
      mockPrisma.appointment.update.mockResolvedValue({ id: 'appt-1', status: AppointmentStatus.COMPLETED });
      mockPayments.getWallet.mockResolvedValue({ id: 'clinic-wallet-1' });
      mockPayments.creditWallet.mockResolvedValue({});

      await service.updateAppointmentStatus('user-1', 'appt-1', { status: AppointmentStatus.COMPLETED });

      expect(mockPayments.creditWallet).toHaveBeenCalledWith(
        'clinic-wallet-1',
        5000,
        expect.stringContaining('appt-1'),
        expect.objectContaining({ appointment_id: 'appt-1', patient_id: 'patient-1' }),
      );
    });

    it('does not credit when completing a free appointment', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);
      mockPrisma.appointment.findUnique.mockResolvedValue({
        id: 'appt-1',
        clinic_id: 'clinic-1',
        fee: new Prisma.Decimal('0'),
      });
      mockPrisma.appointment.update.mockResolvedValue({ id: 'appt-1', status: AppointmentStatus.COMPLETED });

      await service.updateAppointmentStatus('user-1', 'appt-1', { status: AppointmentStatus.COMPLETED });

      expect(mockPayments.creditWallet).not.toHaveBeenCalled();
    });
  });

  describe('getPatientAppointments', () => {
    it('returns appointments for the patient ordered by created_at desc', async () => {
      const appts = [{ id: 'appt-1' }];
      mockPrisma.appointment.findMany.mockResolvedValue(appts);

      const result = await service.getPatientAppointments('patient-1');

      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { patient_id: 'patient-1' },
          orderBy: { created_at: 'desc' },
        }),
      );
      expect(result).toBe(appts);
    });
  });

  describe('getClinicAppointments', () => {
    it('throws NotFoundException when clinic not found', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(service.getClinicAppointments('user-1')).rejects.toThrow(NotFoundException);
    });

    it('returns clinic appointments filtered by status when provided', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-1', user_id: 'user-1' });
      mockPrisma.appointment.findMany.mockResolvedValue([]);

      await service.getClinicAppointments('user-1', AppointmentStatus.CONFIRMED);

      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ clinic_id: 'clinic-1', status: AppointmentStatus.CONFIRMED }),
        }),
      );
    });
  });
});
