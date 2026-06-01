import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { Redis } from 'ioredis';
import { PrismaService } from './prisma.service';
import { AuthResponseDto } from './dto/auth-response.dto';
import { JwtPayload } from './strategies/jwt.strategy';
import { GoogleLoginDto } from './dto/google-login.dto';
import { OAuth2Client, TokenPayload } from 'google-auth-library';

const REFRESH_KEY = (userId: string) => `refresh:${userId}`;
const OTP_TTL_SECONDS = 600;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly redis: Redis;
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    this.redis = new Redis(this.config.get<string>('REDIS_URL')!);
    this.googleClient = new OAuth2Client(this.config.get<string>('GOOGLE_CLIENT_ID'));
  }

  async sendOtp(phone: string): Promise<{ message: string; expires_in: number }> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

    await this.prisma.otpCode.create({ data: { phone, code, expires_at } });

    if (this.config.get<string>('NODE_ENV') === 'development') {
      this.logger.log(`[DEV] OTP for ${phone}: ${code}`);
    } else {
      await this.sendViaSms(phone, code);
    }

    return { message: 'OTP sent', expires_in: OTP_TTL_SECONDS };
  }

  async verifyOtp(phone: string, code: string): Promise<AuthResponseDto> {
    const otp = await this.prisma.otpCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expires_at: { gt: new Date() },
      },
    });

    if (!otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });

    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await this.prisma.user.create({ data: { phone } });
      await this.prisma.wallet.create({ data: { user_id: user.id } });
    }

    const accessToken = this.signAccessToken(user.id, user.phone);
    const refreshToken = this.signRefreshToken(user.id);

    const refreshExpiry = this.parseExpiry(
      this.config.get<string>('JWT_REFRESH_EXPIRY') ?? '30d',
    );
    await this.redis.set(REFRESH_KEY(user.id), refreshToken, 'EX', refreshExpiry);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: { id: user.id, phone: user.phone, name: user.name, district_id: user.district_id },
    };
  }

  async googleLogin(dto: GoogleLoginDto): Promise<AuthResponseDto> {
    const payload = await this.verifyGoogleToken(dto.id_token);

    if (!payload.email || payload.email_verified === false) {
      throw new UnauthorizedException('Google account has no verified email');
    }

    const email = payload.email;
    const name = payload.name ?? email;
    const avatarUrl = payload.picture;

    // No dedicated google_id/email column yet — key Google users by a derived
    // phone so the existing unique-phone find-or-create flow applies.
    const mockPhone = `google-${email}`;
    let user = await this.prisma.user.findUnique({ where: { phone: mockPhone } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone: mockPhone,
          name,
          avatar_url: avatarUrl,
          district_id: null,
        },
      });
      await this.prisma.wallet.create({ data: { user_id: user.id } });
    } else {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          name,
          avatar_url: avatarUrl || user.avatar_url,
        },
      });
    }

    const accessToken = this.signAccessToken(user.id, user.phone);
    const refreshToken = this.signRefreshToken(user.id);

    const refreshExpiry = this.parseExpiry(
      this.config.get<string>('JWT_REFRESH_EXPIRY') ?? '30d',
    );
    await this.redis.set(REFRESH_KEY(user.id), refreshToken, 'EX', refreshExpiry);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: { id: user.id, phone: user.phone, name: user.name, district_id: user.district_id },
    };
  }

  private async verifyGoogleToken(idToken: string): Promise<TokenPayload> {
    const audience = this.config.get<string>('GOOGLE_CLIENT_ID');
    try {
      const ticket = await this.googleClient.verifyIdToken({ idToken, audience });
      const payload = ticket.getPayload();
      if (!payload) throw new Error('Empty token payload');
      return payload;
    } catch (err) {
      this.logger.warn(`Google token verification failed: ${err}`);
      throw new UnauthorizedException('Invalid Google token');
    }
  }

  async refresh(refreshToken: string): Promise<{ access_token: string }> {
    let payload: JwtPayload & { type?: string };
    try {
      payload = this.jwt.verify<JwtPayload & { type?: string }>(refreshToken, {
        secret: this.config.get<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const stored = await this.redis.get(REFRESH_KEY(payload.sub));
    if (!stored || stored !== refreshToken) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.is_active) {
      throw new UnauthorizedException();
    }

    return { access_token: this.signAccessToken(user.id, user.phone) };
  }

  async logout(userId: string): Promise<{ message: string }> {
    await this.redis.del(REFRESH_KEY(userId));
    return { message: 'Logged out' };
  }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        name: true,
        avatar_url: true,
        district_id: true,
        created_at: true,
      },
    });
  }

  async updateMe(userId: string, data: { name?: string; phone?: string; district_id?: string }) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        phone: data.phone,
        district_id: data.district_id,
      },
      select: {
        id: true,
        phone: true,
        name: true,
        avatar_url: true,
        district_id: true,
        created_at: true,
      },
    });
  }

  private signAccessToken(userId: string, phone: string): string {
    const payload: JwtPayload = { sub: userId, phone };
    return this.jwt.sign(payload, {
      expiresIn: this.config.get<string>('JWT_ACCESS_EXPIRY') ?? '15m',
    });
  }

  private signRefreshToken(userId: string): string {
    return this.jwt.sign(
      { sub: userId, type: 'refresh' },
      { expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRY') ?? '30d' },
    );
  }

  private async sendViaSms(phone: string, code: string): Promise<void> {
    const baseUrl = this.config.get<string>('TERMII_BASE_URL');
    await axios.post(`${baseUrl}/sms/send`, {
      to: phone,
      from: this.config.get<string>('TERMII_SENDER_ID'),
      sms: `Your CityConnect OTP is ${code}. Valid for 10 minutes.`,
      type: 'plain',
      channel: 'generic',
      api_key: this.config.get<string>('TERMII_API_KEY'),
    });
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 2592000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * (multipliers[unit] ?? 1);
  }
}
