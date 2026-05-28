import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { LandlordService } from './landlord.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly landlordService: LandlordService,
    private readonly eventBus: EventBus,
  ) {}

  async createProperty(userId: string, dto: CreatePropertyDto): Promise<any> {
    const landlord = await this.landlordService.getLandlordByUserId(userId);
    const property = await this.prisma.property.create({
      data: {
        landlord_id: landlord.id,
        title: dto.title,
        description: dto.description,
        type: dto.type as any,
        rent_amount: dto.rent_amount,
        rent_period: dto.rent_period as any,
        rooms: dto.rooms,
        bathrooms: dto.bathrooms,
        address: dto.address,
        district_id: dto.district_id,
        amenities: dto.amenities ?? [],
      },
    });

    await this.eventBus.emit({
      type: 'PROPERTY_LISTED',
      property_id: property.id,
      title: property.title,
      rent_amount: Number(property.rent_amount),
      rooms: property.rooms,
      district_id: property.district_id,
    });

    return property;
  }

  async getDistrictProperties(districtId: string, type?: string): Promise<any[]> {
    return this.prisma.property.findMany({
      where: {
        district_id: districtId,
        is_active: true,
        is_available: true,
        ...(type && { type: type as any }),
      },
      include: { landlord: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getPropertyById(propertyId: string): Promise<any> {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
      include: { landlord: true },
    });
    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async getLandlordProperties(userId: string): Promise<any[]> {
    const landlord = await this.landlordService.getLandlordByUserId(userId);
    return this.prisma.property.findMany({
      where: { landlord_id: landlord.id },
      orderBy: { created_at: 'desc' },
    });
  }

  async updateProperty(userId: string, propertyId: string, dto: UpdatePropertyDto): Promise<any> {
    const landlord = await this.landlordService.getLandlordByUserId(userId);
    const property = await this.getPropertyById(propertyId);
    if (property.landlord_id !== landlord.id) {
      throw new ForbiddenException('Property does not belong to you');
    }
    return this.prisma.property.update({
      where: { id: propertyId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.type !== undefined && { type: dto.type as any }),
        ...(dto.rent_amount !== undefined && { rent_amount: dto.rent_amount }),
        ...(dto.rent_period !== undefined && { rent_period: dto.rent_period as any }),
        ...(dto.rooms !== undefined && { rooms: dto.rooms }),
        ...(dto.bathrooms !== undefined && { bathrooms: dto.bathrooms }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.district_id !== undefined && { district_id: dto.district_id }),
        ...(dto.amenities !== undefined && { amenities: dto.amenities }),
      },
    });
  }
}
