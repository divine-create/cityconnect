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
import { CommerceController } from './commerce.controller';
import { MerchantService } from './merchant.service';
import { ProductService } from './product.service';
import { OrderService } from './order.service';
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

const mockMerchantService = {
  getDistrictMerchants: jest.fn(),
  getMerchantById: jest.fn(),
  getMerchantByUserId: jest.fn(),
  onboardMerchant: jest.fn(),
  updateMerchant: jest.fn(),
};

const mockProductService = {
  getMerchantProducts: jest.fn(),
  getProductById: jest.fn(),
  addProduct: jest.fn(),
  updateProduct: jest.fn(),
};

const mockOrderService = {
  createOrder: jest.fn(),
  getBuyerOrders: jest.fn(),
  getMerchantOrders: jest.fn(),
  updateOrderStatus: jest.fn(),
};

describe('CommerceController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommerceController],
      providers: [
        { provide: MerchantService, useValue: mockMerchantService },
        { provide: ProductService, useValue: mockProductService },
        { provide: OrderService, useValue: mockOrderService },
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

  describe('GET /api/v1/commerce/merchants', () => {
    it('returns 200 with district_id param (public)', async () => {
      mockMerchantService.getDistrictMerchants.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/commerce/merchants?district_id=yaba-lagos')
        .expect(200);

      expect(mockMerchantService.getDistrictMerchants).toHaveBeenCalledWith(
        'yaba-lagos',
        undefined,
      );
    });

    it('returns 400 when district_id is missing', async () => {
      await request(app.getHttpServer()).get('/api/v1/commerce/merchants').expect(400);
    });

    it('does not require auth token', async () => {
      mockMerchantService.getDistrictMerchants.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/commerce/merchants?district_id=yaba-lagos')
        .expect(200);
    });
  });

  describe('POST /api/v1/commerce/merchants', () => {
    const validBody = {
      name: 'Test Merchant',
      category: 'SUPERMARKET',
      address: '14 Test St',
      district_id: 'yaba-lagos',
    };

    it('returns 401 without auth token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/commerce/merchants')
        .send(validBody)
        .expect(401);
    });

    it('returns 201 with valid auth and body', async () => {
      mockMerchantService.onboardMerchant.mockResolvedValue({ id: 'merch-1', ...validBody });

      await request(app.getHttpServer())
        .post('/api/v1/commerce/merchants')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(201);
    });

    it('returns 400 for missing required fields', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/commerce/merchants')
        .set('Authorization', 'Bearer valid-token')
        .send({ name: 'Only name' })
        .expect(400);
    });
  });

  describe('POST /api/v1/commerce/orders', () => {
    const validOrder = {
      merchant_id: 'merch-1',
      items: [{ product_id: 'prod-1', quantity: 2 }],
    };

    it('returns 401 without auth', async () => {
      await request(app.getHttpServer()).post('/api/v1/commerce/orders').send(validOrder).expect(401);
    });

    it('returns 400 when service throws insufficient balance', async () => {
      const { BadRequestException } = await import('@nestjs/common');
      mockOrderService.createOrder.mockRejectedValue(
        new BadRequestException('Insufficient wallet balance'),
      );

      await request(app.getHttpServer())
        .post('/api/v1/commerce/orders')
        .set('Authorization', 'Bearer valid-token')
        .send(validOrder)
        .expect(400);
    });

    it('returns 201 on success', async () => {
      mockOrderService.createOrder.mockResolvedValue({ id: 'order-1', status: 'PENDING' });

      await request(app.getHttpServer())
        .post('/api/v1/commerce/orders')
        .set('Authorization', 'Bearer valid-token')
        .send(validOrder)
        .expect(201);
    });
  });

  describe('GET /api/v1/commerce/merchants/:id (public)', () => {
    it('returns 200 for valid merchant id', async () => {
      mockMerchantService.getMerchantById.mockResolvedValue({ id: 'merch-1', products: [] });

      await request(app.getHttpServer())
        .get('/api/v1/commerce/merchants/merch-1')
        .expect(200);
    });
  });
});
