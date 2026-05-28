import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Appointment, AppointmentStatus, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { BookAppointmentDto } from './dto/book-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

@Injectable()
export class AppointmentService {
  private readonly logger = new Logger(AppointmentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async bookAppointment(patientId: string, dto: BookAppointmentDto): Promise<Appointment> {
    const slot = await this.prisma.availabilitySlot.findUnique({
      where: { id: dto.slot_id },
      include: { doctor: { include: { clinic: true } } },
    });
    if (!slot) throw new NotFoundException('Slot not found');
    if (slot.is_booked) throw new BadRequestException('Slot is already booked');
    if (slot.doctor_id !== dto.doctor_id) throw new BadRequestException('Slot does not belong to the specified doctor');

    const fee = dto.fee ?? 0;

    if (fee > 0) {
      const wallet = await this.paymentsService.getWallet(patientId);
      if (new Prisma.Decimal(wallet.balance.toString()).lt(fee)) {
        throw new BadRequestException('Insufficient wallet balance');
      }
    }

    const appointment = await this.prisma.$transaction(async (tx) => {
      await tx.availabilitySlot.update({ where: { id: dto.slot_id }, data: { is_booked: true } });

      return tx.appointment.create({
        data: {
          clinic_id: slot.doctor.clinic_id,
          doctor_id: dto.doctor_id,
          patient_id: patientId,
          slot_id: dto.slot_id,
          reason: dto.reason,
          fee: fee,
        },
        include: { doctor: true, clinic: true, slot: true },
      });
    });

    if (fee > 0) {
      try {
        const wallet = await this.paymentsService.getWallet(patientId);
        await this.paymentsService.debitWallet(
          wallet.id,
          fee,
          `Appointment booking: ${appointment.id}`,
          { appointment_id: appointment.id, doctor_id: dto.doctor_id },
        );
      } catch (err) {
        this.logger.error(`Wallet debit failed for appointment ${appointment.id}: ${err}`);
        await this.prisma.$transaction(async (tx) => {
          await tx.appointment.update({ where: { id: appointment.id }, data: { status: AppointmentStatus.CANCELLED } });
          await tx.availabilitySlot.update({ where: { id: dto.slot_id }, data: { is_booked: false } });
        });
        throw err;
      }
    }

    return appointment;
  }

  async updateAppointmentStatus(
    clinicUserId: string,
    appointmentId: string,
    dto: UpdateAppointmentStatusDto,
  ): Promise<Appointment> {
    const clinic = await this.prisma.clinic.findUnique({ where: { user_id: clinicUserId } });
    if (!clinic) throw new NotFoundException('Clinic not found');

    const appointment = await this.prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.clinic_id !== clinic.id) throw new ForbiddenException('Appointment does not belong to your clinic');

    const updated = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: dto.status },
      include: { doctor: true, clinic: true, slot: true },
    });

    if (dto.status === AppointmentStatus.COMPLETED && appointment.fee.toNumber() > 0) {
      try {
        const clinicWallet = await this.paymentsService.getWallet(clinic.user_id);
        await this.paymentsService.creditWallet(
          clinicWallet.id,
          appointment.fee.toNumber(),
          `Appointment payout: ${appointmentId}`,
          { appointment_id: appointmentId, patient_id: appointment.patient_id },
        );
      } catch (err) {
        this.logger.error(`Clinic credit failed for appointment ${appointmentId}: ${err}`);
      }
    }

    return updated;
  }

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    return this.prisma.appointment.findMany({
      where: { patient_id: patientId },
      include: { doctor: true, clinic: true, slot: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getClinicAppointments(clinicUserId: string, status?: AppointmentStatus): Promise<Appointment[]> {
    const clinic = await this.prisma.clinic.findUnique({ where: { user_id: clinicUserId } });
    if (!clinic) throw new NotFoundException('Clinic not found');

    return this.prisma.appointment.findMany({
      where: {
        clinic_id: clinic.id,
        ...(status ? { status } : {}),
      },
      include: { doctor: true, slot: true },
      orderBy: { created_at: 'desc' },
    });
  }
}
