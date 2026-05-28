import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { CreateLandlordDto } from './dto/create-landlord.dto';

@Injectable()
export class LandlordService {
  constructor(private readonly prisma: PrismaService) {}

  async onboardLandlord(userId: string, dto: CreateLandlordDto): Promise<any> {
    const existing = await this.prisma.landlord.findUnique({ where: { user_id: userId } });
    if (existing) return existing;
    return this.prisma.landlord.create({
      data: { user_id: userId, business_name: dto.business_name },
    });
  }

  async getLandlordByUserId(userId: string): Promise<any> {
    const landlord = await this.prisma.landlord.findUnique({ where: { user_id: userId } });
    if (!landlord) throw new NotFoundException('You are not registered as a landlord');
    return landlord;
  }
}
