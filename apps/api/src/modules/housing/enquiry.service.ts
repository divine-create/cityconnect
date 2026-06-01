import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { LandlordService } from './landlord.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class EnquiryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly landlordService: LandlordService,
  ) {}

  async createEnquiry(tenantId: string, dto: CreateEnquiryDto): Promise<any> {
    const property = await this.prisma.property.findUnique({ where: { id: dto.property_id } });
    if (!property) throw new NotFoundException('Property not found');

    const existing = await this.prisma.enquiry.findFirst({
      where: { property_id: dto.property_id, tenant_id: tenantId, status: 'OPEN' },
    });

    const enquiry = existing ?? await this.prisma.enquiry.create({
      data: { property_id: dto.property_id, tenant_id: tenantId },
    });

    // Send the initial message in the same request if provided
    if (dto.message?.trim()) {
      await this.prisma.enquiryMessage.create({
        data: { enquiry_id: enquiry.id, sender_id: tenantId, body: dto.message.trim() },
      });
    }

    return enquiry;
  }

  async sendMessage(userId: string, enquiryId: string, dto: SendMessageDto): Promise<any> {
    const enquiry = await this.prisma.enquiry.findUnique({
      where: { id: enquiryId },
      include: { property: { include: { landlord: true } } },
    });
    if (!enquiry) throw new NotFoundException('Enquiry not found');

    const isLandlord = enquiry.property.landlord.user_id === userId;
    const isTenant = enquiry.tenant_id === userId;
    if (!isLandlord && !isTenant) throw new ForbiddenException('Access denied');

    return this.prisma.enquiryMessage.create({
      data: { enquiry_id: enquiryId, sender_id: userId, body: dto.body },
    });
  }

  async getEnquiryMessages(userId: string, enquiryId: string): Promise<any[]> {
    const enquiry = await this.prisma.enquiry.findUnique({
      where: { id: enquiryId },
      include: { property: { include: { landlord: true } } },
    });
    if (!enquiry) throw new NotFoundException('Enquiry not found');

    const isLandlord = enquiry.property.landlord.user_id === userId;
    const isTenant = enquiry.tenant_id === userId;
    if (!isLandlord && !isTenant) throw new ForbiddenException('Access denied');

    return this.prisma.enquiryMessage.findMany({
      where: { enquiry_id: enquiryId },
      orderBy: { created_at: 'asc' },
    });
  }

  async getMyEnquiries(tenantId: string): Promise<any[]> {
    return this.prisma.enquiry.findMany({
      where: { tenant_id: tenantId },
      include: { property: true },
    });
  }

  async getLandlordEnquiries(userId: string): Promise<any[]> {
    const landlord = await this.landlordService.getLandlordByUserId(userId);
    return this.prisma.enquiry.findMany({
      where: { property: { landlord_id: landlord.id } },
      include: {
        property: true,
        messages: { orderBy: { created_at: 'desc' }, take: 1 },
      },
      orderBy: { created_at: 'desc' },
    });
  }
}
