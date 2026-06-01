import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ClinicType } from '@prisma/client';
import { ClinicService } from './clinic.service';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';

const mockPrisma = {
  clinic: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  doctor: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  availabilitySlot: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
};

const mockEventBus = {
  emit: jest.fn().mockResolvedValue(undefined),
};

describe('ClinicService', () => {
  let service: ClinicService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventBus, useValue: mockEventBus },
      ],
    }).compile();

    service = module.get<ClinicService>(ClinicService);
  });

  const baseDto = {
    name: 'Reddington Clinic',
    address: '12 Idejo St',
    district_id: 'vi-lagos',
  };

  describe('onboardClinic', () => {
    it('throws ConflictException when a clinic already exists for the user', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-existing' });

      await expect(service.onboardClinic('user-1', baseDto)).rejects.toThrow(ConflictException);
      expect(mockPrisma.clinic.create).not.toHaveBeenCalled();
    });

    it('creates a clinic linked to the user without emitting when closed', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);
      const created = { id: 'clinic-1', user_id: 'user-1', type: ClinicType.CLINIC, is_open: false };
      mockPrisma.clinic.create.mockResolvedValue(created);

      const result = await service.onboardClinic('user-1', baseDto);

      expect(mockPrisma.clinic.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ user_id: 'user-1', name: 'Reddington Clinic' }),
        }),
      );
      expect(mockEventBus.emit).not.toHaveBeenCalled();
      expect(result).toBe(created);
    });

    it('emits PHARMACY_NOW_OPEN when an open pharmacy is onboarded', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);
      mockPrisma.clinic.create.mockResolvedValue({
        id: 'clinic-1',
        name: 'Health Plus',
        type: ClinicType.PHARMACY,
        district_id: 'vi-lagos',
        is_open: true,
      });

      await service.onboardClinic('user-1', { ...baseDto, type: ClinicType.PHARMACY, is_open: true });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'PHARMACY_NOW_OPEN', pharmacy_id: 'clinic-1' }),
      );
    });

    it('emits DOCTOR_SLOT_AVAILABLE when an open non-pharmacy clinic is onboarded', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);
      mockPrisma.clinic.create.mockResolvedValue({
        id: 'clinic-1',
        name: 'Reddington Clinic',
        type: ClinicType.CLINIC,
        district_id: 'vi-lagos',
        is_open: true,
      });

      await service.onboardClinic('user-1', { ...baseDto, is_open: true });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'DOCTOR_SLOT_AVAILABLE', clinic_id: 'clinic-1' }),
      );
    });
  });

  describe('getClinicByUserId', () => {
    it('returns the clinic for the user', async () => {
      const clinic = { id: 'clinic-1', user_id: 'user-1' };
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);

      const result = await service.getClinicByUserId('user-1');

      expect(result).toBe(clinic);
    });

    it('throws NotFoundException when no clinic for the user', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(service.getClinicByUserId('user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getClinicById', () => {
    it('returns the clinic with active doctors', async () => {
      const clinic = { id: 'clinic-1', doctors: [] };
      mockPrisma.clinic.findUnique.mockResolvedValue(clinic);

      const result = await service.getClinicById('clinic-1');

      expect(result).toBe(clinic);
    });

    it('throws NotFoundException when clinic not found', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(service.getClinicById('clinic-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateClinic', () => {
    const existing = { id: 'clinic-1', user_id: 'user-1', type: ClinicType.CLINIC, is_open: false, district_id: 'vi-lagos', name: 'Reddington Clinic' };

    it('emits open event when toggling from closed to open', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(existing);
      mockPrisma.clinic.update.mockResolvedValue({ ...existing, is_open: true });

      await service.updateClinic('user-1', { is_open: true });

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'DOCTOR_SLOT_AVAILABLE' }),
      );
    });

    it('does not emit when clinic was already open', async () => {
      const alreadyOpen = { ...existing, is_open: true };
      mockPrisma.clinic.findUnique.mockResolvedValue(alreadyOpen);
      mockPrisma.clinic.update.mockResolvedValue(alreadyOpen);

      await service.updateClinic('user-1', { name: 'New Name' });

      expect(mockEventBus.emit).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when clinic does not exist', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(service.updateClinic('user-1', { is_open: true })).rejects.toThrow(NotFoundException);
    });
  });

  describe('getDistrictClinics', () => {
    it('queries active clinics in the district', async () => {
      mockPrisma.clinic.findMany.mockResolvedValue([]);

      await service.getDistrictClinics('vi-lagos');

      expect(mockPrisma.clinic.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ district_id: 'vi-lagos', is_active: true }),
        }),
      );
    });

    it('applies type filter when provided', async () => {
      mockPrisma.clinic.findMany.mockResolvedValue([]);

      await service.getDistrictClinics('vi-lagos', ClinicType.PHARMACY);

      expect(mockPrisma.clinic.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ type: ClinicType.PHARMACY }),
        }),
      );
    });
  });

  describe('addDoctor', () => {
    it('creates a doctor under the user clinic', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-1', user_id: 'user-1' });
      const created = { id: 'doc-1', clinic_id: 'clinic-1', name: 'Dr Ada' };
      mockPrisma.doctor.create.mockResolvedValue(created);

      const result = await service.addDoctor('user-1', { name: 'Dr Ada', specialty: 'Cardiology' });

      expect(mockPrisma.doctor.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ clinic_id: 'clinic-1', name: 'Dr Ada', specialty: 'Cardiology' }),
        }),
      );
      expect(result).toBe(created);
    });

    it('throws NotFoundException when user has no clinic', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue(null);

      await expect(service.addDoctor('user-1', { name: 'Dr Ada', specialty: 'Cardiology' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('addAvailabilitySlot', () => {
    const dto = { doctor_id: 'doc-1', date: '2026-10-20', start_time: '09:00', end_time: '09:30' };

    it('creates a slot and emits DOCTOR_SLOT_AVAILABLE', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-1', user_id: 'user-1', name: 'Reddington', district_id: 'vi-lagos' });
      mockPrisma.doctor.findUnique.mockResolvedValue({ id: 'doc-1', clinic_id: 'clinic-1', specialty: 'Cardiology' });
      const slot = { id: 'slot-1', doctor_id: 'doc-1' };
      mockPrisma.availabilitySlot.create.mockResolvedValue(slot);

      const result = await service.addAvailabilitySlot('user-1', dto);

      expect(mockPrisma.availabilitySlot.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ doctor_id: 'doc-1', start_time: '09:00', end_time: '09:30' }),
        }),
      );
      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'DOCTOR_SLOT_AVAILABLE', clinic_id: 'clinic-1', specialty: 'Cardiology' }),
      );
      expect(result).toBe(slot);
    });

    it('throws NotFoundException when doctor not found', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-1', user_id: 'user-1' });
      mockPrisma.doctor.findUnique.mockResolvedValue(null);

      await expect(service.addAvailabilitySlot('user-1', dto)).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when doctor belongs to another clinic', async () => {
      mockPrisma.clinic.findUnique.mockResolvedValue({ id: 'clinic-1', user_id: 'user-1' });
      mockPrisma.doctor.findUnique.mockResolvedValue({ id: 'doc-1', clinic_id: 'clinic-OTHER' });

      await expect(service.addAvailabilitySlot('user-1', dto)).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.availabilitySlot.create).not.toHaveBeenCalled();
    });
  });

  describe('getAvailableSlots', () => {
    it('queries unbooked slots for a doctor on a given date', async () => {
      mockPrisma.availabilitySlot.findMany.mockResolvedValue([]);

      await service.getAvailableSlots('doc-1', '2026-10-20');

      expect(mockPrisma.availabilitySlot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ doctor_id: 'doc-1', is_booked: false }),
        }),
      );
    });
  });
});
