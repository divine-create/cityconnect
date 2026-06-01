import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from './auth.decorator';
import { PrismaService } from './prisma.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (process.env.NODE_ENV === 'development' && authHeader) {
      if (authHeader === 'Bearer mock-jwt-token') {
        let user = await this.prisma.user.findUnique({
          where: { id: '00000000-0000-0000-0000-000000000001' },
        });
        if (!user) {
          user = await this.prisma.user.create({
            data: {
              id: '00000000-0000-0000-0000-000000000001',
              phone: '+2348000000001',
              name: 'Test Merchant',
              is_active: true,
            },
          });
          await this.prisma.wallet.create({
            data: { user_id: user.id, balance: 100000 },
          });
        }
        request.user = user;
        return true;
      }

      if (authHeader === 'Bearer mock-rider-token') {
        let user = await this.prisma.user.findUnique({
          where: { id: '00000000-0000-0000-0000-000000000002' },
        });
        if (!user) {
          user = await this.prisma.user.create({
            data: {
              id: '00000000-0000-0000-0000-000000000002',
              phone: '+2348000000002',
              name: 'Test Rider',
              is_active: true,
            },
          });
          await this.prisma.wallet.create({
            data: { user_id: user.id, balance: 0 },
          });
        }
        request.user = user;
        return true;
      }

      if (authHeader === 'Bearer mock-resident-token') {
        let user = await this.prisma.user.findUnique({
          where: { id: '00000000-0000-0000-0000-000000000003' },
        });
        if (!user) {
          user = await this.prisma.user.create({
            data: {
              id: '00000000-0000-0000-0000-000000000003',
              phone: '+2348000000003',
              name: 'Test Resident',
              is_active: true,
            },
          });
          await this.prisma.wallet.create({
            data: { user_id: user.id, balance: 50000 },
          });
        }
        request.user = user;
        return true;
      }
    }

    return (await super.canActivate(context)) as boolean;
  }
}
