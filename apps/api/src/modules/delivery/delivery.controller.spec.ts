import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as request from 'supertest';
import { DeliveryController } from './delivery.controller';
import { RiderService } from './rider.service';
import { JobService } from './job.service';
import { IS_PUBLIC_KEY } from '../../core/auth/auth.decorator';

const fakeUser = { id: 'user-1', phone: '+2348000000000', is_active: true };

@Injectable()
class MockJwtGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const auth = req.headers['authorization'];
    if (auth === 'Bearer valid-token') {
      req.user = fakeUser;
      return true;
    }
    return false;
  }
}

describe('DeliveryController (integration)', () => {
  let app: INestApplication;

  const mockRiderService = {
    registerRider: jest.fn(),
    getRiderByUserId: jest.fn(),
    getRiderStats: jest.fn(),
    updateRiderStatus: jest.fn(),
    updateRiderLocation: jest.fn(),
    getOnlineRiders: jest.fn(),
  };
  const mockJobService = {
    getPendingJobs: jest.fn(),
    getRiderJobs: jest.fn(),
    getCustomerJobs: jest.fn(),
    createJob: jest.fn(),
    getJobById: jest.fn(),
    acceptJob: jest.fn(),
    updateJobStatus: jest.fn(),
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [DeliveryController],
      providers: [
        { provide: RiderService, useValue: mockRiderService },
        { provide: JobService, useValue: mockJobService },
        Reflector,
        {
          provide: APP_GUARD,
          useFactory: (r: Reflector) => new MockJwtGuard(r),
          inject: [Reflector],
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/delivery/jobs/pending returns pending jobs (public)', async () => {
    mockJobService.getPendingJobs.mockResolvedValue([{ id: 'job-1' }]);
    await request(app.getHttpServer())
      .get('/api/v1/delivery/jobs/pending?district_id=yaba-lagos')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual([{ id: 'job-1' }]);
      });
    expect(mockJobService.getPendingJobs).toHaveBeenCalledWith('yaba-lagos');
  });

  it('POST /api/v1/delivery/riders/register requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/delivery/riders/register')
      .send({ name: 'Ade', phone: '+2348000000000', district_id: 'yaba-lagos' })
      .expect(403);
  });

  it('POST /api/v1/delivery/riders/register registers a rider when authed', async () => {
    mockRiderService.registerRider.mockResolvedValue({ id: 'rider-1' });
    const body = { name: 'Ade', phone: '+2348000000000', district_id: 'yaba-lagos' };
    await request(app.getHttpServer())
      .post('/api/v1/delivery/riders/register')
      .set('Authorization', 'Bearer valid-token')
      .send(body)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'rider-1' });
      });
    expect(mockRiderService.registerRider).toHaveBeenCalledWith('user-1', body);
  });

  it('POST /api/v1/delivery/riders/register rejects an invalid body', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/delivery/riders/register')
      .set('Authorization', 'Bearer valid-token')
      .send({ name: 'A' })
      .expect(400);
  });

  it('POST /api/v1/delivery/jobs/:id/accept delegates to the service', async () => {
    mockJobService.acceptJob.mockResolvedValue({ id: 'job-1', status: 'ASSIGNED' });
    await request(app.getHttpServer())
      .post('/api/v1/delivery/jobs/job-1/accept')
      .set('Authorization', 'Bearer valid-token')
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'job-1', status: 'ASSIGNED' });
      });
    expect(mockJobService.acceptJob).toHaveBeenCalledWith('user-1', 'job-1');
  });

  it('PATCH /api/v1/delivery/jobs/:id/status updates the job status', async () => {
    mockJobService.updateJobStatus.mockResolvedValue({ id: 'job-1', status: 'DELIVERED' });
    await request(app.getHttpServer())
      .patch('/api/v1/delivery/jobs/job-1/status')
      .set('Authorization', 'Bearer valid-token')
      .send({ status: 'DELIVERED' })
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'job-1', status: 'DELIVERED' });
      });
    expect(mockJobService.updateJobStatus).toHaveBeenCalledWith('user-1', 'job-1', {
      status: 'DELIVERED',
    });
  });

  it('PATCH /api/v1/delivery/jobs/:id/status rejects an invalid status', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/delivery/jobs/job-1/status')
      .set('Authorization', 'Bearer valid-token')
      .send({ status: 'TELEPORTED' })
      .expect(400);
  });
});
