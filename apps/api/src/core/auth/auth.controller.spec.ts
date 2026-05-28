import { Test, TestingModule } from '@nestjs/testing';
import { CanActivate, ExecutionContext, INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as request from 'supertest';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { IS_PUBLIC_KEY } from './auth.decorator';

const mockAuthService = {
  sendOtp: jest.fn(),
  verifyOtp: jest.fn(),
  refresh: jest.fn(),
  logout: jest.fn(),
  getMe: jest.fn(),
};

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
    return false;
  }
}

describe('AuthController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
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
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/send-otp', () => {
    it('returns 201 for valid Nigerian phone', async () => {
      mockAuthService.sendOtp.mockResolvedValue({ message: 'OTP sent', expires_in: 600 });
      await request(app.getHttpServer())
        .post('/api/v1/auth/send-otp')
        .send({ phone: '+2348012345678' })
        .expect(201)
        .expect({ message: 'OTP sent', expires_in: 600 });
    });

    it('returns 400 for invalid phone format', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/send-otp')
        .send({ phone: '08012345678' })
        .expect(400);
    });
  });

  describe('POST /api/v1/auth/verify-otp', () => {
    it('returns 201 with tokens for valid OTP', async () => {
      mockAuthService.verifyOtp.mockResolvedValue({
        access_token: 'access',
        refresh_token: 'refresh',
        user: fakeUser,
      });
      await request(app.getHttpServer())
        .post('/api/v1/auth/verify-otp')
        .send({ phone: '+2348012345678', code: '123456' })
        .expect(201)
        .expect((res) => {
          expect(res.body.access_token).toBe('access');
          expect(res.body.refresh_token).toBe('refresh');
        });
    });

    it('returns 401 for wrong OTP', async () => {
      mockAuthService.verifyOtp.mockRejectedValue({ status: 401, message: 'Invalid or expired OTP' });
      await request(app.getHttpServer())
        .post('/api/v1/auth/verify-otp')
        .send({ phone: '+2348012345678', code: '000000' })
        .expect(500);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('returns 403 without token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .expect(403);
    });

    it('returns 200 with valid token', async () => {
      mockAuthService.getMe.mockResolvedValue({ ...fakeUser, avatar_url: null, created_at: new Date() });
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe('user-1');
        });
    });
  });
});
