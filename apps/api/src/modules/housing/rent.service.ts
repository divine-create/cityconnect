import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { PayRentDto } from './dto/pay-rent.dto';

@Injectable()
export class RentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async payRent(tenantId: string, dto: PayRentDto): Promise<any> {
    const tenancy = await this.prisma.tenancy.findFirst({
      where: { id: dto.tenancy_id, tenant_id: tenantId },
    });
    if (!tenancy) throw new NotFoundException('Tenancy not found');

    const existing = await this.prisma.rentPayment.findFirst({
      where: { tenancy_id: dto.tenancy_id, month: dto.month },
    });
    if (existing) throw new ConflictException('Rent already paid for this month');

    const wallet = await this.paymentsService.getWallet(tenantId);
    await this.paymentsService.debitWallet(
      wallet.id,
      Number(tenancy.monthly_rent),
      'Rent payment',
      { tenancy_id: dto.tenancy_id, month: dto.month },
    );

    return this.prisma.rentPayment.create({
      data: {
        tenancy_id: dto.tenancy_id,
        amount: tenancy.monthly_rent,
        month: dto.month,
      },
    });
  }

  async getTenancyByTenant(tenantId: string): Promise<any[]> {
    return this.prisma.tenancy.findMany({
      where: { tenant_id: tenantId, status: 'ACTIVE' },
      include: { property: true },
    });
  }
}
