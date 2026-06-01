import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { OrganiserService } from './organiser.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';

@Injectable()
export class EventService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly organiserService: OrganiserService,
    private readonly eventBus: EventBus,
  ) {}

  async createEvent(userId: string, dto: CreateEventDto): Promise<any> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    return this.prisma.event.create({
      data: {
        organiser_id: organiser.id,
        title: dto.title,
        description: dto.description,
        category: dto.category as any,
        address: dto.address,
        district_id: dto.district_id,
        starts_at: new Date(dto.starts_at),
        ends_at: dto.ends_at ? new Date(dto.ends_at) : undefined,
        cover_url: dto.cover_url,
        is_published: false,
      },
    });
  }

  async publishEvent(userId: string, eventId: string): Promise<any> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.organiser_id !== organiser.id) throw new ForbiddenException('Event does not belong to you');

    const updated = await this.prisma.event.update({
      where: { id: eventId },
      data: { is_published: true },
    });

    const ticketTypes = await this.prisma.ticketType.findMany({ where: { event_id: eventId } });
    const lowestPrice =
      ticketTypes.length > 0 ? Math.min(...ticketTypes.map((t) => Number(t.price))) : 0;

    await this.eventBus.emit({
      type: 'EVENT_CREATED',
      event_id: event.id,
      title: event.title,
      starts_at: event.starts_at.toISOString(),
      is_free: lowestPrice === 0,
      district_id: event.district_id,
    });

    return updated;
  }

  async getTicketTypes(eventId: string): Promise<any[]> {
    return this.prisma.ticketType.findMany({
      where: { event_id: eventId },
      orderBy: { price: 'asc' },
    });
  }

  async addTicketType(userId: string, eventId: string, dto: CreateTicketTypeDto): Promise<any> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.organiser_id !== organiser.id) throw new ForbiddenException('Event does not belong to you');

    return this.prisma.ticketType.create({
      data: { event_id: eventId, name: dto.name, price: dto.price, quantity: dto.quantity },
    });
  }

  async updateEvent(userId: string, eventId: string, dto: UpdateEventDto): Promise<any> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.organiser_id !== organiser.id) throw new ForbiddenException('Event does not belong to you');

    return this.prisma.event.update({
      where: { id: eventId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.category !== undefined && { category: dto.category as any }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.district_id !== undefined && { district_id: dto.district_id }),
        ...(dto.starts_at !== undefined && { starts_at: new Date(dto.starts_at) }),
        ...(dto.ends_at !== undefined && { ends_at: new Date(dto.ends_at) }),
        ...(dto.cover_url !== undefined && { cover_url: dto.cover_url }),
      },
    });
  }

  async getUpcomingEvents(districtId: string, category?: string): Promise<any[]> {
    return this.prisma.event.findMany({
      where: {
        district_id: districtId,
        is_published: true,
        is_active: true,
        starts_at: { gt: new Date() },
        ...(category && { category: category as any }),
      },
      include: { organiser: true, ticket_types: true },
      orderBy: { starts_at: 'asc' },
    });
  }

  async getEventById(eventId: string): Promise<any> {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { organiser: true, ticket_types: true },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async getOrganiserEvents(userId: string): Promise<any[]> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    return this.prisma.event.findMany({
      where: { organiser_id: organiser.id },
      orderBy: { starts_at: 'desc' },
    });
  }
}
