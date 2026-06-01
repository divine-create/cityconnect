import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from './prisma.service';

const mockPrisma = {
  otpCode: {
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  wallet: {
    create: jest.fn(),
  },
};

const mockVerifyIdToken = jest.fn();

jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
}));

const mockJwt = {
  sign: jest.fn(),
  verify: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string) => {
    const values: Record<string, string> = {
      NODE_ENV: 'development',
      JWT_SECRET: 'test-secret',
      JWT_ACCESS_EXPIRY: '15m',
      JWT_REFRESH_EXPIRY: '30d',
      REDIS_URL: 'redis://localhost:6379',
      TERMII_BASE_URL: 'https://api.ng.termii.com/api',
      TERMII_SENDER_ID: 'CityConnect',
      TERMII_API_KEY: 'test-key',
      GOOGLE_CLIENT_ID: 'test-google-client-id.apps.googleusercontent.com',
    };
    return values[key];
  }),
};

const mockRedis = {
  set: jest.fn(),
  get: jest.fn(),
  del: jest.fn(),
};

jest.mock('ioredis', () => {
  return { Redis: jest.fn().mockImplementation(() => mockRedis) };
});

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('sendOtp', () => {
    it('generates OTP and saves to DB in dev mode without calling Termii', async () => {
      mockPrisma.otpCode.create.mockResolvedValue({});
      const result = await service.sendOtp('+2348012345678');
      expect(mockPrisma.otpCode.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ phone: '+2348012345678' }) }),
      );
      expect(result).toEqual({ message: 'OTP sent', expires_in: 600 });
    });

    it('returns 600 seconds expiry', async () => {
      mockPrisma.otpCode.create.mockResolvedValue({});
      const result = await service.sendOtp('+2348012345678');
      expect(result.expires_in).toBe(600);
    });
  });

  describe('verifyOtp', () => {
    const phone = '+2348012345678';
    const code = '123456';
    const fakeOtp = { id: 'otp-1', phone, code, used: false, expires_at: new Date(Date.now() + 60000) };
    const fakeUser = { id: 'user-1', phone, name: null, district_id: null, is_active: true };

    it('returns tokens for valid OTP (existing user)', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(fakeOtp);
      mockPrisma.otpCode.update.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue(fakeUser);
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      const result = await service.verifyOtp(phone, code);
      expect(result.access_token).toBe('access-token');
      expect(result.refresh_token).toBe('refresh-token');
      expect(result.user.id).toBe('user-1');
    });

    it('throws for expired or invalid OTP', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(null);
      await expect(service.verifyOtp(phone, code)).rejects.toThrow(UnauthorizedException);
    });

    it('throws for already-used OTP', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(null);
      await expect(service.verifyOtp(phone, code)).rejects.toThrow(UnauthorizedException);
    });

    it('creates new user if phone not found', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(fakeOtp);
      mockPrisma.otpCode.update.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(fakeUser);
      mockPrisma.wallet.create.mockResolvedValue({});
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      await service.verifyOtp(phone, code);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({ data: { phone } });
    });

    it('creates wallet for new user', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(fakeOtp);
      mockPrisma.otpCode.update.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(fakeUser);
      mockPrisma.wallet.create.mockResolvedValue({});
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      await service.verifyOtp(phone, code);
      expect(mockPrisma.wallet.create).toHaveBeenCalledWith({ data: { user_id: fakeUser.id } });
    });
  });

  describe('googleLogin', () => {
    const idToken = 'google-id-token';
    const googlePayload = {
      email: 'chidi@gmail.com',
      email_verified: true,
      name: 'Chidi Okeke',
      picture: 'https://example.com/avatar.png',
    };
    const mockPhone = 'google-chidi@gmail.com';
    const fakeUser = {
      id: 'user-g1',
      phone: mockPhone,
      name: 'Chidi Okeke',
      avatar_url: 'https://example.com/avatar.png',
      district_id: null,
    };

    const mockTicket = (payload: unknown) => ({ getPayload: () => payload });

    it('verifies the ID token against the configured client ID', async () => {
      mockVerifyIdToken.mockResolvedValue(mockTicket(googlePayload));
      mockPrisma.user.findUnique.mockResolvedValue(fakeUser);
      mockPrisma.user.update.mockResolvedValue(fakeUser);
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      await service.googleLogin({ id_token: idToken });

      expect(mockVerifyIdToken).toHaveBeenCalledWith({
        idToken,
        audience: 'test-google-client-id.apps.googleusercontent.com',
      });
    });

    it('returns tokens for an existing Google user and updates profile', async () => {
      mockVerifyIdToken.mockResolvedValue(mockTicket(googlePayload));
      mockPrisma.user.findUnique.mockResolvedValue(fakeUser);
      mockPrisma.user.update.mockResolvedValue(fakeUser);
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      const result = await service.googleLogin({ id_token: idToken });

      expect(mockPrisma.user.update).toHaveBeenCalled();
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
      expect(result.access_token).toBe('access-token');
      expect(result.refresh_token).toBe('refresh-token');
      expect(result.user.id).toBe('user-g1');
    });

    it('creates a new user and wallet on first Google login', async () => {
      mockVerifyIdToken.mockResolvedValue(mockTicket(googlePayload));
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(fakeUser);
      mockPrisma.wallet.create.mockResolvedValue({});
      mockJwt.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      mockRedis.set.mockResolvedValue('OK');

      await service.googleLogin({ id_token: idToken });

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ phone: mockPhone, name: 'Chidi Okeke' }),
      });
      expect(mockPrisma.wallet.create).toHaveBeenCalledWith({ data: { user_id: fakeUser.id } });
    });

    it('throws if the Google token is invalid', async () => {
      mockVerifyIdToken.mockRejectedValue(new Error('Invalid token signature'));

      await expect(service.googleLogin({ id_token: idToken })).rejects.toThrow(UnauthorizedException);
    });

    it('throws if the Google account has no verified email', async () => {
      mockVerifyIdToken.mockResolvedValue(
        mockTicket({ ...googlePayload, email_verified: false }),
      );

      await expect(service.googleLogin({ id_token: idToken })).rejects.toThrow(UnauthorizedException);
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    const userId = 'user-1';
    const phone = '+2348012345678';
    const token = 'valid-refresh-token';

    it('returns new access token for valid refresh token in Redis', async () => {
      mockJwt.verify.mockReturnValue({ sub: userId, type: 'refresh' });
      mockRedis.get.mockResolvedValue(token);
      mockPrisma.user.findUnique.mockResolvedValue({ id: userId, phone, is_active: true });
      mockJwt.sign.mockReturnValue('new-access-token');

      const result = await service.refresh(token);
      expect(result.access_token).toBe('new-access-token');
    });

    it('throws if refresh token not in Redis', async () => {
      mockJwt.verify.mockReturnValue({ sub: userId, type: 'refresh' });
      mockRedis.get.mockResolvedValue(null);

      await expect(service.refresh(token)).rejects.toThrow(UnauthorizedException);
    });

    it('throws if JWT verification fails', async () => {
      mockJwt.verify.mockImplementation(() => { throw new Error('jwt malformed'); });

      await expect(service.refresh(token)).rejects.toThrow(UnauthorizedException);
    });
  });
});
