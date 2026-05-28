import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { ClinicService } from './clinic.service';
import { AppointmentService } from './appointment.service';
import { PatientService } from './patient.service';
import { PrismaService } from './prisma.service';
import { PaymentsModule } from '../../core/payments/payments.module';
import { EventBusModule } from '../../platform/event-bus.module';

@Module({
  imports: [PaymentsModule, EventBusModule],
  controllers: [HealthController],
  providers: [ClinicService, AppointmentService, PatientService, PrismaService],
})
export class HealthModule {}
