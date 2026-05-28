import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';
import { PaymentsService } from './payments.service';
import { PrismaService } from './prisma.service';
import { PaystackService } from './paystack.service';

const fakeWallet = {
  id: 'wallet-1',
  user_id: 'user-1',
  balance: new Prisma.Decimal('0.00'),
  currency: 'NGN',
  created_at: new Date(),
  updated_at: new Date(),
};

const fakeWalletWithUser = {
  ...fakeWallet,
  user: { id: 'user-1', phone: '+2348012345678' },
};

const mockPrisma = {
  wallet: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  transaction: {
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  paystackPayment: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  $transaction: jest.fn(),
  $queryRaw: jest.fn(),
};

const mockPaystack = {
  initializePayment: jest.fn(),
  verifyPayment: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string) => {
    const values: Record<string, string> = {
      PAYSTACK_WEBHOOK_SECRET: 'test-webhook-secret',
    };
    return values[key];
  }),
};

describe('PaymentsService', () => {
  let service: PaymentsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (fn: (tx: typeof mockPrisma) => unknown) =>
      fn(mockPrisma),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaystackService, useValue: mockPaystack },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  describe('getWallet', () => {
    it('returns wallet for valid userId', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue(fakeWallet);
      const result = await service.getWallet('user-1');
      expect(result).toEqual(fakeWallet);
      expect(mockPrisma.wallet.findUnique).toHaveBeenCalledWith({ where: { user_id: 'user-1' } });
    });

    it('throws NotFoundException for unknown user', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.getWallet('unknown')).rejects.toThrow(NotFoundException);
    });
  });

  describe('initiateFunding', () => {
    it('throws BadRequestException for amount below minimum', async () => {
      await expect(service.initiateFunding('user-1', 50)).rejects.toThrow(BadRequestException);
    });

    it('creates PaystackPayment record and returns authorization_url', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue(fakeWalletWithUser);
      mockPaystack.initializePayment.mockResolvedValue({
        authorization_url: 'https://paystack.com/pay/test',
        access_code: 'access-123',
        reference: expect.any(String),
      });
      mockPrisma.paystackPayment.create.mockResolvedValue({});

      const result = await service.initiateFunding('user-1', 500);

      expect(result.authorization_url).toBe('https://paystack.com/pay/test');
      expect(result.reference).toBeDefined();
      expect(mockPrisma.paystackPayment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            wallet_id: 'wallet-1',
            paystack_status: 'pending',
          }),
        }),
      );
    });

    it('converts amount to kobo when calling Paystack', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue(fakeWalletWithUser);
      mockPaystack.initializePayment.mockResolvedValue({
        authorization_url: 'https://paystack.com/pay/test',
        access_code: 'access-123',
        reference: 'ref-1',
      });
      mockPrisma.paystackPayment.create.mockResolvedValue({});

      await service.initiateFunding('user-1', 500);

      expect(mockPaystack.initializePayment).toHaveBeenCalledWith(
        expect.any(String),
        50000, // 500 NGN * 100 = 50000 kobo
        expect.any(String),
        expect.any(Object),
      );
    });
  });

  describe('verifyAndCreditWallet', () => {
    const fakePayment = {
      id: 'pay-1',
      reference: 'CC-ref-1',
      wallet_id: 'wallet-1',
      amount: new Prisma.Decimal('500.00'),
      paystack_status: 'pending',
    };

    const fakeTransaction = {
      id: 'tx-1',
      wallet_id: 'wallet-1',
      type: 'CREDIT',
      amount: new Prisma.Decimal('500.00'),
      status: 'SUCCESS',
    };

    it('credits wallet on successful payment', async () => {
      mockPrisma.paystackPayment.findUnique.mockResolvedValue(fakePayment);
      mockPaystack.verifyPayment.mockResolvedValue({
        status: 'success',
        reference: 'CC-ref-1',
        channel: 'card',
        paid_at: null,
      });
      mockPrisma.$queryRaw.mockResolvedValue([{ balance: '0.00' }]);
      mockPrisma.wallet.update.mockResolvedValue({});
      mockPrisma.transaction.create.mockResolvedValue(fakeTransaction);
      mockPrisma.paystackPayment.update.mockResolvedValue({});

      const result = await service.verifyAndCreditWallet('CC-ref-1');
      expect(result).toEqual(fakeTransaction);
      expect(mockPrisma.wallet.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ balance: new Prisma.Decimal('500.00') }),
        }),
      );
    });

    it('throws ConflictException if already processed', async () => {
      mockPrisma.paystackPayment.findUnique.mockResolvedValue({
        ...fakePayment,
        paystack_status: 'success',
      });
      await expect(service.verifyAndCreditWallet('CC-ref-1')).rejects.toThrow(ConflictException);
    });

    it('throws BadRequestException if Paystack says failed', async () => {
      mockPrisma.paystackPayment.findUnique.mockResolvedValue(fakePayment);
      mockPaystack.verifyPayment.mockResolvedValue({ status: 'failed' });
      await expect(service.verifyAndCreditWallet('CC-ref-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('transferBetweenWallets', () => {
    const senderWallet = { ...fakeWallet, id: 'wallet-sender', balance: new Prisma.Decimal('1000.00') };
    const receiverWallet = { ...fakeWallet, id: 'wallet-receiver', balance: new Prisma.Decimal('0.00') };

    it('debits sender and credits receiver atomically', async () => {
      mockPrisma.wallet.findUnique
        .mockResolvedValueOnce(senderWallet)
        .mockResolvedValueOnce(receiverWallet);

      mockPrisma.$queryRaw.mockResolvedValue([
        { id: 'wallet-receiver', balance: '0.00' },
        { id: 'wallet-sender', balance: '1000.00' },
      ]);
      mockPrisma.wallet.update.mockResolvedValue({});
      mockPrisma.transaction.create
        .mockResolvedValueOnce({ id: 'debit-tx' })
        .mockResolvedValueOnce({ id: 'credit-tx' });

      const result = await service.transferBetweenWallets('user-1', 'wallet-receiver', 500, 'Test');

      expect(result.debit_transaction).toEqual({ id: 'debit-tx' });
      expect(result.credit_transaction).toEqual({ id: 'credit-tx' });
      expect(mockPrisma.wallet.update).toHaveBeenCalledTimes(2);
    });

    it('throws BadRequestException if sender has insufficient balance', async () => {
      mockPrisma.wallet.findUnique
        .mockResolvedValueOnce({ ...senderWallet, balance: new Prisma.Decimal('100.00') })
        .mockResolvedValueOnce(receiverWallet);

      await expect(
        service.transferBetweenWallets('user-1', 'wallet-receiver', 500, 'Test'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('debitWallet', () => {
    it('throws BadRequestException if insufficient balance', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue({
        ...fakeWallet,
        balance: new Prisma.Decimal('50.00'),
      });
      await expect(service.debitWallet('wallet-1', 500, 'Order payment')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debits wallet and returns transaction', async () => {
      mockPrisma.wallet.findUnique.mockResolvedValue({
        ...fakeWallet,
        balance: new Prisma.Decimal('1000.00'),
      });
      mockPrisma.$queryRaw.mockResolvedValue([{ balance: '1000.00' }]);
      mockPrisma.wallet.update.mockResolvedValue({});
      const fakeTx = { id: 'tx-debit-1' };
      mockPrisma.transaction.create.mockResolvedValue(fakeTx);

      const result = await service.debitWallet('wallet-1', 500, 'Order payment');
      expect(result).toEqual(fakeTx);
    });
  });

  describe('handlePaystackWebhook', () => {
    const secret = 'test-webhook-secret';

    it('throws UnauthorizedException for invalid signature', async () => {
      const rawBody = Buffer.from(JSON.stringify({ event: 'charge.success', data: { reference: 'ref' } }));
      await expect(service.handlePaystackWebhook('bad-signature', rawBody)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('calls verifyAndCreditWallet on charge.success', async () => {
      const payload = { event: 'charge.success', data: { reference: 'CC-ref-1' } };
      const rawBody = Buffer.from(JSON.stringify(payload));
      const validSig = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

      jest.spyOn(service, 'verifyAndCreditWallet').mockResolvedValue({ id: 'tx-1' } as never);

      await service.handlePaystackWebhook(validSig, rawBody);
      expect(service.verifyAndCreditWallet).toHaveBeenCalledWith('CC-ref-1');
    });

    it('does not throw on charge.success processing error (Paystack gets 200)', async () => {
      const payload = { event: 'charge.success', data: { reference: 'CC-ref-already-done' } };
      const rawBody = Buffer.from(JSON.stringify(payload));
      const validSig = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

      jest.spyOn(service, 'verifyAndCreditWallet').mockRejectedValue(new ConflictException('Already processed'));

      await expect(service.handlePaystackWebhook(validSig, rawBody)).resolves.toBeUndefined();
    });
  });
});
