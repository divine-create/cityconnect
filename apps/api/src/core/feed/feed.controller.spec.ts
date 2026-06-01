import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as request from 'supertest';
import { IS_PUBLIC_KEY } from '../auth/auth.decorator';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';

const mockFeedService = {
  getDistrictFeed: jest.fn(),
  createCityNotice: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string) => {
    if (key === 'LAUNCH_DISTRICT_ID') return 'yaba-lagos';
    return null;
  }),
};

const fakeUser = {
  id: 'user-1',
  phone: '+2348012345678',
  district_id: 'yaba-lagos',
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

describe('FeedController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FeedController],
      providers: [
        { provide: FeedService, useValue: mockFeedService },
        { provide: ConfigService, useValue: mockConfig },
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

  describe('GET /api/v1/feed', () => {
    it('is public — returns 200 without auth, using the launch district', async () => {
      mockFeedService.getDistrictFeed.mockResolvedValue({
        events: [],
        next_cursor: null,
        has_more: false,
      });

      await request(app.getHttpServer())
        .get('/api/v1/feed')
        .expect(200)
        .expect({ events: [], next_cursor: null, has_more: false });

      expect(mockFeedService.getDistrictFeed).toHaveBeenCalledWith('yaba-lagos', undefined, 20);
    });

    it('uses the districtId query param when provided', async () => {
      mockFeedService.getDistrictFeed.mockResolvedValue({
        events: [],
        next_cursor: null,
        has_more: false,
      });

      await request(app.getHttpServer())
        .get('/api/v1/feed?districtId=ikeja-lagos')
        .expect(200);

      expect(mockFeedService.getDistrictFeed).toHaveBeenCalledWith('ikeja-lagos', undefined, 20);
    });

    it('passes cursor to service for paginated results', async () => {
      const cursor = new Date().toISOString();
      mockFeedService.getDistrictFeed.mockResolvedValue({
        events: [],
        next_cursor: null,
        has_more: false,
      });

      await request(app.getHttpServer())
        .get(`/api/v1/feed?cursor=${encodeURIComponent(cursor)}`)
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(mockFeedService.getDistrictFeed).toHaveBeenCalledWith(
        fakeUser.district_id,
        cursor,
        20,
      );
    });

    it('caps limit at 50', async () => {
      mockFeedService.getDistrictFeed.mockResolvedValue({
        events: [],
        next_cursor: null,
        has_more: false,
      });

      await request(app.getHttpServer())
        .get('/api/v1/feed?limit=100')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(mockFeedService.getDistrictFeed).toHaveBeenCalledWith(
        fakeUser.district_id,
        undefined,
        50,
      );
    });
  });

  describe('POST /api/v1/feed/notice', () => {
    const validDto = {
      district_id: 'yaba-lagos',
      title: 'Test notice',
      body: 'CityConnect feed is live',
      severity: 'info',
    };

    it('returns 201 with saved notice', async () => {
      const saved = { id: '1', ...validDto, type: 'CITY_NOTICE', created_at: new Date().toISOString() };
      mockFeedService.createCityNotice.mockResolvedValue(saved);

      await request(app.getHttpServer())
        .post('/api/v1/feed/notice')
        .set('Authorization', 'Bearer valid-token')
        .send(validDto)
        .expect(201);
    });

    it('returns 401 without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/feed/notice')
        .send(validDto)
        .expect(401);
    });

    it('returns 400 for invalid severity', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/feed/notice')
        .set('Authorization', 'Bearer valid-token')
        .send({ ...validDto, severity: 'critical' })
        .expect(400);
    });
  });
});
