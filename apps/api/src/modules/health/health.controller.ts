import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { User, ClinicType, AppointmentStatus } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { ClinicService } from './clinic.service';
import { AppointmentService } from './appointment.service';
import { PatientService } from './patient.service';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { AddSlotDto } from './dto/add-slot.dto';
import { BookAppointmentDto } from './dto/book-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { UpdatePatientProfileDto } from './dto/update-patient-profile.dto';

@Controller('health')
export class HealthController {
  constructor(
    private readonly clinicService: ClinicService,
    private readonly appointmentService: AppointmentService,
    private readonly patientService: PatientService,
  ) {}

  // ── Public: browse ────────────────────────────────────────────────────────

  @Get('clinics')
  @Public()
  async getDistrictClinics(
    @Query('district_id') districtId: string,
    @Query('type') type?: ClinicType,
  ) {
    if (!districtId) throw new BadRequestException('district_id is required');
    return this.clinicService.getDistrictClinics(districtId, type);
  }

  @Get('doctors/:doctorId/slots')
  @Public()
  async getAvailableSlots(
    @Param('doctorId') doctorId: string,
    @Query('date') date?: string,
  ) {
    return this.clinicService.getAvailableSlots(doctorId, date);
  }

  // NOTE: static /me routes declared before parameterized /:id

  @Post('clinics')
  async onboardClinic(@CurrentUser() user: User, @Body() dto: CreateClinicDto) {
    return this.clinicService.onboardClinic(user.id, dto);
  }

  @Get('clinics/me')
  async getMyClinic(@CurrentUser() user: User) {
    return this.clinicService.getClinicByUserId(user.id);
  }

  @Patch('clinics/me')
  async updateClinic(@CurrentUser() user: User, @Body() dto: Partial<CreateClinicDto>) {
    return this.clinicService.updateClinic(user.id, dto);
  }

  @Post('clinics/me/doctors')
  async addDoctor(@CurrentUser() user: User, @Body() dto: CreateDoctorDto) {
    return this.clinicService.addDoctor(user.id, dto);
  }

  @Post('clinics/me/slots')
  async addAvailabilitySlot(@CurrentUser() user: User, @Body() dto: AddSlotDto) {
    return this.clinicService.addAvailabilitySlot(user.id, dto);
  }

  @Get('clinics/me/appointments')
  async getClinicAppointments(
    @CurrentUser() user: User,
    @Query('status') status?: AppointmentStatus,
  ) {
    return this.appointmentService.getClinicAppointments(user.id, status);
  }

  @Patch('clinics/me/appointments/:appointmentId/status')
  async updateAppointmentStatus(
    @CurrentUser() user: User,
    @Param('appointmentId') appointmentId: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentService.updateAppointmentStatus(user.id, appointmentId, dto);
  }

  @Get('clinics/:id')
  @Public()
  async getClinic(@Param('id') clinicId: string) {
    return this.clinicService.getClinicById(clinicId);
  }

  // ── Protected: patient ────────────────────────────────────────────────────

  @Post('appointments')
  async bookAppointment(@CurrentUser() user: User, @Body() dto: BookAppointmentDto) {
    return this.appointmentService.bookAppointment(user.id, dto);
  }

  @Get('appointments/my')
  async getPatientAppointments(@CurrentUser() user: User) {
    return this.appointmentService.getPatientAppointments(user.id);
  }

  @Get('profile')
  async getPatientProfile(@CurrentUser() user: User) {
    return this.patientService.getOrCreateProfile(user.id);
  }

  @Patch('profile')
  async updatePatientProfile(@CurrentUser() user: User, @Body() dto: UpdatePatientProfileDto) {
    return this.patientService.updateProfile(user.id, dto);
  }
}
