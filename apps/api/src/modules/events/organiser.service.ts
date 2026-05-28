import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { CreateOrganiserDto } from './dto/create-organiser.dto';

@Injectable()
export class OrganiserService {
  constructor(private readonly prisma: PrismaService) {}

  async onboardOrganiser(userId: string, dto: CreateOrganiserDto): Promise<any> {
    const existing = await this.prisma.organiser.findUnique({ where: { user_id: userId } });
    if (existing) return existing;
    return this.prisma.organiser.create({
      data: { user_id: userId, name: dto.name, bio: dto.bio },
    });
  }

  async getOrganiserByUserId(userId: string): Promise<any> {
    const organiser = await this.prisma.organiser.findUnique({ where: { user_id: userId } });
    if (!organiser) throw new NotFoundException('Not registered as organiser');
    return organiser;
  }
}
