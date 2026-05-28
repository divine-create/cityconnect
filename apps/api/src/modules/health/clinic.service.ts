import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { Clinic, Doctor, AvailabilitySlot, ClinicType } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { AddSlotDto } from './dto/add-slot.dto';

@Injectable()
export class ClinicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
  ) {}

  async onboardClinic(userId: string, dto: CreateClinicDto): Promise<Clinic> {
    const existing = await this.prisma.clinic.findUnique({ where: { user_id: userId } });
    if (existing) throw new ConflictException('Clinic already exists for this user');

    const clinic = await this.prisma.clinic.create({
      data: {
        user_id: userId,
        name: dto.name,
        description: dto.description,
        type: dto.type ?? ClinicType.CLINIC,
        address: dto.address,
        district_id: dto.district_id,
        lat: dto.lat,
        lng: dto.lng,
        phone: dto.phone,
        logo_url: dto.logo_url,
        is_open: dto.is_open ?? false,
      },
    });

    if (clinic.is_open) {
      await this.emitOpenEvent(clinic);
    }

    return clinic;
  }

  async getClinicByUserId(userId: string): Promise<Clinic> {
    const clinic = await this.prisma.clinic.findUnique({ where: { user_id: userId } });
    if (!clinic) throw new NotFoundException('Clinic not found');
    return clinic;
  }

  async getClinicById(clinicId: string): Promise<Clinic> {
    const clinic = await this.prisma.clinic.findUnique({
      where: { id: clinicId },
      include: { doctors: { where: { is_active: true } } },
    });
    if (!clinic) throw new NotFoundException('Clinic not found');
    return clinic;
  }

  async updateClinic(userId: string, dto: Partial<CreateClinicDto>): Promise<Clinic> {
    const clinic = await this.getClinicByUserId(userId);
    const wasOpen = clinic.is_open;

    const updated = await this.prisma.clinic.update({
      where: { id: clinic.id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.logo_url !== undefined && { logo_url: dto.logo_url }),
        ...(dto.is_open !== undefined && { is_open: dto.is_open }),
      },
    });

    if (!wasOpen && updated.is_open) {
      await this.emitOpenEvent(updated);
    }

    return updated;
  }

  async getDistrictClinics(districtId: string, type?: ClinicType): Promise<Clinic[]> {
    return this.prisma.clinic.findMany({
      where: {
        district_id: districtId,
        is_active: true,
        ...(type ? { type } : {}),
      },
      orderBy: [{ is_open: 'desc' }, { name: 'asc' }],
    });
  }

  async addDoctor(userId: string, dto: CreateDoctorDto): Promise<Doctor> {
    const clinic = await this.getClinicByUserId(userId);

    return this.prisma.doctor.create({
      data: {
        clinic_id: clinic.id,
        name: dto.name,
        specialty: dto.specialty,
        bio: dto.bio,
        photo_url: dto.photo_url,
      },
    });
  }

  async addAvailabilitySlot(userId: string, dto: AddSlotDto): Promise<AvailabilitySlot> {
    const clinic = await this.getClinicByUserId(userId);

    const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctor_id } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (doctor.clinic_id !== clinic.id) throw new ForbiddenException('Doctor does not belong to your clinic');

    const slot = await this.prisma.availabilitySlot.create({
      data: {
        doctor_id: dto.doctor_id,
        date: new Date(dto.date),
        start_time: dto.start_time,
        end_time: dto.end_time,
      },
    });

    await this.eventBus.emit({
      type: 'DOCTOR_SLOT_AVAILABLE',
      clinic_id: clinic.id,
      clinic_name: clinic.name,
      specialty: doctor.specialty,
      district_id: clinic.district_id,
    });

    return slot;
  }

  async getAvailableSlots(doctorId: string, date?: string): Promise<AvailabilitySlot[]> {
    const now = new Date();
    return this.prisma.availabilitySlot.findMany({
      where: {
        doctor_id: doctorId,
        is_booked: false,
        ...(date ? { date: new Date(date) } : { date: { gte: now } }),
      },
      orderBy: [{ date: 'asc' }, { start_time: 'asc' }],
    });
  }

  private async emitOpenEvent(clinic: Clinic): Promise<void> {
    if (clinic.type === ClinicType.PHARMACY) {
      await this.eventBus.emit({
        type: 'PHARMACY_NOW_OPEN',
        pharmacy_id: clinic.id,
        pharmacy_name: clinic.name,
        district_id: clinic.district_id,
      });
    } else {
      await this.eventBus.emit({
        type: 'DOCTOR_SLOT_AVAILABLE',
        clinic_id: clinic.id,
        clinic_name: clinic.name,
        specialty: 'General',
        district_id: clinic.district_id,
      });
    }
  }
}
