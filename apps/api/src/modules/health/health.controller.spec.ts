import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as express from 'express';
import * as request from 'supertest';
import { HealthController } from './health.controller';
import { ClinicService } from './clinic.service';
import { AppointmentService } from './appointment.service';
import { PatientService } from './patient.service';
import { IS_PUBLIC_KEY } from '../../core/auth/auth.decorator';

const fakeUser = {
  id: 'user-1',
  phone: '+2348012345678',
  name: null,
  district_id: null,
  is_active: true,
};

class MockJwtGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const auth = (req.headers['authorization'] as string) ?? '';
    if (auth === 'Bearer valid-token') {
      req.user = fakeUser;
      return true;
    }
    throw new UnauthorizedException();
  }
}

const mockClinicService = {
  getDistrictClinics: jest.fn(),
  getAvailableSlots: jest.fn(),
  onboardClinic: jest.fn(),
  updateClinic: jest.fn(),
  addDoctor: jest.fn(),
  addAvailabilitySlot: jest.fn(),
  getClinicById: jest.fn(),
  getClinicByUserId: jest.fn(),
};

const mockAppointmentService = {
  getClinicAppointments: jest.fn(),
  updateAppointmentStatus: jest.fn(),
  bookAppointment: jest.fn(),
  getPatientAppointments: jest.fn(),
};

const mockPatientService = {
  getOrCreateProfile: jest.fn(),
  updateProfile: jest.fn(),
};

describe('HealthController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: ClinicService, useValue: mockClinicService },
        { provide: AppointmentService, useValue: mockAppointmentService },
        { provide: PatientService, useValue: mockPatientService },
        Reflector,
        {
          provide: APP_GUARD,
          useFactory: (reflector: Reflector) => new MockJwtGuard(reflector),
          inject: [Reflector],
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.use(express.json());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/health/clinics (public)', () => {
    it('returns 200 and delegates with district_id', async () => {
      mockClinicService.getDistrictClinics.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/health/clinics?district_id=vi-lagos')
        .expect(200);

      expect(mockClinicService.getDistrictClinics).toHaveBeenCalledWith('vi-lagos', undefined);
    });

    it('returns 400 when district_id is missing', async () => {
      await request(app.getHttpServer()).get('/api/v1/health/clinics').expect(400);
    });
  });

  describe('GET /api/v1/health/doctors/:doctorId/slots (public)', () => {
    it('returns 200 and delegates doctor id and date', async () => {
      mockClinicService.getAvailableSlots.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/health/doctors/doc-1/slots?date=2026-10-20')
        .expect(200);

      expect(mockClinicService.getAvailableSlots).toHaveBeenCalledWith('doc-1', '2026-10-20');
    });
  });

  describe('POST /api/v1/health/clinics', () => {
    const validBody = {
      name: 'Reddington Clinic',
      address: '12 Idejo St',
      district_id: 'vi-lagos',
    };

    it('returns 401 without auth token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/health/clinics')
        .send(validBody)
        .expect(401);
    });

    it('returns 201 and delegates with user id and dto', async () => {
      mockClinicService.onboardClinic.mockResolvedValue({ id: 'clinic-1', ...validBody });

      await request(app.getHttpServer())
        .post('/api/v1/health/clinics')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(201);

      expect(mockClinicService.onboardClinic).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ name: 'Reddington Clinic' }),
      );
    });

    it('GET /api/v1/health/clinics/me returns the caller clinic', async () => {
      mockClinicService.getClinicByUserId.mockResolvedValue({ id: 'clinic-1' });
      await request(app.getHttpServer())
        .get('/api/v1/health/clinics/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200)
        .expect((res) => expect(res.body).toEqual({ id: 'clinic-1' }));
      expect(mockClinicService.getClinicByUserId).toHaveBeenCalledWith('user-1');
    });

    it('GET /api/v1/health/clinics/me requires auth', async () => {
      await request(app.getHttpServer()).get('/api/v1/health/clinics/me').expect(401);
    });

    it('returns 400 for missing required fields', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/health/clinics')
        .set('Authorization', 'Bearer valid-token')
        .send({ name: 'Only name' })
        .expect(400);
    });
  });

  describe('POST /api/v1/health/appointments', () => {
    const validBody = { doctor_id: 'doc-1', slot_id: 'slot-1' };

    it('returns 401 without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/health/appointments')
        .send(validBody)
        .expect(401);
    });

    it('returns 400 when service reports the slot is booked', async () => {
      const { BadRequestException } = await import('@nestjs/common');
      mockAppointmentService.bookAppointment.mockRejectedValue(
        new BadRequestException('Slot is already booked'),
      );

      await request(app.getHttpServer())
        .post('/api/v1/health/appointments')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(400);
    });

    it('returns 201 on success and delegates with user id', async () => {
      mockAppointmentService.bookAppointment.mockResolvedValue({ id: 'appt-1' });

      await request(app.getHttpServer())
        .post('/api/v1/health/appointments')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(201);

      expect(mockAppointmentService.bookAppointment).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ doctor_id: 'doc-1', slot_id: 'slot-1' }),
      );
    });
  });

  describe('GET /api/v1/health/profile', () => {
    it('returns 401 without auth', async () => {
      await request(app.getHttpServer()).get('/api/v1/health/profile').expect(401);
    });

    it('returns 200 and delegates with user id', async () => {
      mockPatientService.getOrCreateProfile.mockResolvedValue({ id: 'profile-1' });

      await request(app.getHttpServer())
        .get('/api/v1/health/profile')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(mockPatientService.getOrCreateProfile).toHaveBeenCalledWith('user-1');
    });
  });

  describe('GET /api/v1/health/clinics/:id (public)', () => {
    it('returns 200 for a valid clinic id', async () => {
      mockClinicService.getClinicById.mockResolvedValue({ id: 'clinic-1', doctors: [] });

      await request(app.getHttpServer()).get('/api/v1/health/clinics/clinic-1').expect(200);

      expect(mockClinicService.getClinicById).toHaveBeenCalledWith('clinic-1');
    });
  });
});
