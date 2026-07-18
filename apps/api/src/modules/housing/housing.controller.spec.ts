import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as request from 'supertest';
import { HousingController } from './housing.controller';
import { LandlordService } from './landlord.service';
import { PropertyService } from './property.service';
import { EnquiryService } from './enquiry.service';
import { RentService } from './rent.service';
import { IS_PUBLIC_KEY } from '../../core/auth/auth.decorator';

const fakeUser = { id: 'user-1', phone: '+2348000000000', is_active: true };
const PROPERTY_ID = '123e4567-e89b-12d3-a456-426614174000';
const TENANCY_ID = '123e4567-e89b-12d3-a456-426614174001';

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

describe('HousingController (integration)', () => {
  let app: INestApplication;

  const mockLandlordService = {
    onboardLandlord: jest.fn(),
    getLandlordByUserId: jest.fn(),
  };
  const mockPropertyService = {
    createProperty: jest.fn(),
    getDistrictProperties: jest.fn(),
    getPropertyById: jest.fn(),
    getLandlordProperties: jest.fn(),
    updateProperty: jest.fn(),
  };
  const mockEnquiryService = {
    createEnquiry: jest.fn(),
    getMyEnquiries: jest.fn(),
    getLandlordEnquiries: jest.fn(),
    getEnquiryMessages: jest.fn(),
    sendMessage: jest.fn(),
  };
  const mockRentService = {
    payRent: jest.fn(),
    getTenancyByTenant: jest.fn(),
  };

  const validProperty = {
    title: 'Cosy 2-bed flat',
    description: 'Nice place',
    type: 'APARTMENT',
    rent_amount: 500000,
    rooms: 2,
    address: '12 Herbert Macaulay',
    district_id: 'yaba-lagos',
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [HousingController],
      providers: [
        { provide: LandlordService, useValue: mockLandlordService },
        { provide: PropertyService, useValue: mockPropertyService },
        { provide: EnquiryService, useValue: mockEnquiryService },
        { provide: RentService, useValue: mockRentService },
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

  it('GET /api/v1/housing/properties returns district properties (public)', async () => {
    mockPropertyService.getDistrictProperties.mockResolvedValue([{ id: 'prop-1' }]);
    await request(app.getHttpServer())
      .get('/api/v1/housing/properties?district_id=yaba-lagos')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual([{ id: 'prop-1' }]);
      });
    expect(mockPropertyService.getDistrictProperties).toHaveBeenCalledWith('yaba-lagos', undefined);
  });

  it('GET /api/v1/housing/properties returns 400 when district_id is missing', async () => {
    await request(app.getHttpServer()).get('/api/v1/housing/properties').expect(400);
  });

  it('GET /api/v1/housing/properties/:id returns a property (public)', async () => {
    mockPropertyService.getPropertyById.mockResolvedValue({ id: 'prop-1' });
    await request(app.getHttpServer())
      .get('/api/v1/housing/properties/prop-1')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'prop-1' });
      });
  });

  it('POST /api/v1/housing/properties requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/housing/properties')
      .send(validProperty)
      .expect(403);
  });

  it('POST /api/v1/housing/properties creates a property when authed', async () => {
    mockPropertyService.createProperty.mockResolvedValue({ id: 'prop-1' });
    await request(app.getHttpServer())
      .post('/api/v1/housing/properties')
      .set('Authorization', 'Bearer valid-token')
      .send(validProperty)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'prop-1' });
      });
    expect(mockPropertyService.createProperty).toHaveBeenCalledWith('user-1', validProperty);
  });

  it('POST /api/v1/housing/properties rejects an invalid body (title too short)', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/housing/properties')
      .set('Authorization', 'Bearer valid-token')
      .send({ ...validProperty, title: 'ab' })
      .expect(400);
  });

  it('POST /api/v1/housing/enquiries creates an enquiry when authed', async () => {
    mockEnquiryService.createEnquiry.mockResolvedValue({ id: 'enq-1' });
    const body = { property_id: PROPERTY_ID, message: 'Is this available?' };
    await request(app.getHttpServer())
      .post('/api/v1/housing/enquiries')
      .set('Authorization', 'Bearer valid-token')
      .send(body)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'enq-1' });
      });
    expect(mockEnquiryService.createEnquiry).toHaveBeenCalledWith('user-1', body);
  });

  it('POST /api/v1/housing/enquiries rejects a non-UUID property_id', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/housing/enquiries')
      .set('Authorization', 'Bearer valid-token')
      .send({ property_id: 'not-a-uuid' })
      .expect(400);
  });

  it('POST /api/v1/housing/rent/pay pays rent when authed', async () => {
    mockRentService.payRent.mockResolvedValue({ id: 'pay-1' });
    const body = { tenancy_id: TENANCY_ID, month: '2026-06' };
    await request(app.getHttpServer())
      .post('/api/v1/housing/rent/pay')
      .set('Authorization', 'Bearer valid-token')
      .send(body)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'pay-1' });
      });
    expect(mockRentService.payRent).toHaveBeenCalledWith('user-1', body);
  });

  it('POST /api/v1/housing/rent/pay rejects a non-UUID tenancy_id', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/housing/rent/pay')
      .set('Authorization', 'Bearer valid-token')
      .send({ tenancy_id: 'ten-1', month: '2026-06' })
      .expect(400);
  });

  it('GET /api/v1/housing/landlords/me returns the caller landlord', async () => {
    mockLandlordService.getLandlordByUserId.mockResolvedValue({ id: 'll-1' });
    await request(app.getHttpServer())
      .get('/api/v1/housing/landlords/me')
      .set('Authorization', 'Bearer valid-token')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'll-1' });
      });
    expect(mockLandlordService.getLandlordByUserId).toHaveBeenCalledWith('user-1');
  });

  it('GET /api/v1/housing/landlords/me requires auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/housing/landlords/me').expect(403);
  });
});
