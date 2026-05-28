import {
  Test,
  TestingModule,
} from '@nestjs/testing';
import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as express from 'express';
import * as request from 'supertest';
import { Prisma } from '@prisma/client';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { IS_PUBLIC_KEY } from '../auth/auth.decorator';

const fakeUser = {
  id: 'user-1',
  phone: '+2348012345678',
  name: null,
  district_id: null,
  is_active: true,
};

const fakeWallet = {
  id: 'wallet-1',
  user_id: 'user-1',
  balance: new Prisma.Decimal('0.00'),
  currency: 'NGN',
  updated_at: new Date(),
};

const mockPaymentsService = {
  getWallet: jest.fn(),
  getTransactionHistory: jest.fn(),
  initiateFunding: jest.fn(),
  verifyAndCreditWallet: jest.fn(),
  transferBetweenWallets: jest.fn(),
  handlePaystackWebhook: jest.fn(),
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

describe('PaymentsController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        { provide: PaymentsService, useValue: mockPaymentsService },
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

  describe('GET /api/v1/payments/wallet', () => {
    it('returns 401 without auth', async () => {
      await request(app.getHttpServer()).get('/api/v1/payments/wallet').expect(401);
    });

    it('returns 200 with balance for authenticated user', async () => {
      mockPaymentsService.getWallet.mockResolvedValue(fakeWallet);
      await request(app.getHttpServer())
        .get('/api/v1/payments/wallet')
        .set('Authorization', 'Bearer valid-token')
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe('wallet-1');
          expect(res.body.currency).toBe('NGN');
        });
    });
  });

  describe('POST /api/v1/payments/fund', () => {
    it('returns 200 with authorization_url for valid amount', async () => {
      mockPaymentsService.initiateFunding.mockResolvedValue({
        authorization_url: 'https://paystack.com/pay/test',
        reference: 'CC-ref-1',
      });
      await request(app.getHttpServer())
        .post('/api/v1/payments/fund')
        .set('Authorization', 'Bearer valid-token')
        .send({ amount: 500 })
        .expect(201)
        .expect((res) => {
          expect(res.body.authorization_url).toBeDefined();
          expect(res.body.reference).toBeDefined();
        });
    });

    it('returns 400 for amount below minimum (DTO validation)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/payments/fund')
        .set('Authorization', 'Bearer valid-token')
        .send({ amount: 50 })
        .expect(400);
    });
  });

  describe('POST /api/v1/payments/transfer', () => {
    it('returns 400 when service throws BadRequestException (insufficient balance)', async () => {
      const { BadRequestException } = await import('@nestjs/common');
      mockPaymentsService.transferBetweenWallets.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );
      await request(app.getHttpServer())
        .post('/api/v1/payments/transfer')
        .set('Authorization', 'Bearer valid-token')
        .send({ to_wallet_id: 'wallet-2', amount: 10000, description: 'Test' })
        .expect(400);
    });
  });

  describe('POST /api/v1/payments/webhook/paystack', () => {
    it('returns 401 for invalid signature', async () => {
      mockPaymentsService.handlePaystackWebhook.mockRejectedValue(
        new UnauthorizedException('Invalid webhook signature'),
      );
      await request(app.getHttpServer())
        .post('/api/v1/payments/webhook/paystack')
        .set('x-paystack-signature', 'bad-sig')
        .send({ event: 'charge.success', data: { reference: 'ref' } })
        .expect(401);
    });

    it('returns 200 with received:true for valid requests', async () => {
      mockPaymentsService.handlePaystackWebhook.mockResolvedValue(undefined);
      await request(app.getHttpServer())
        .post('/api/v1/payments/webhook/paystack')
        .set('x-paystack-signature', 'valid-sig')
        .send({ event: 'charge.success', data: { reference: 'ref' } })
        .expect(201)
        .expect({ received: true });
    });
  });
});
