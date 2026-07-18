import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { OrganiserService } from './organiser.service';
import { EventService } from './event.service';
import { TicketService } from './ticket.service';
import { CreateOrganiserDto } from './dto/create-organiser.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { PurchaseTicketDto } from './dto/purchase-ticket.dto';
import { ScanTicketDto } from './dto/scan-ticket.dto';

@Controller('events')
export class EventsController {
  constructor(
    private readonly organiserService: OrganiserService,
    private readonly eventService: EventService,
    private readonly ticketService: TicketService,
  ) {}

  // ── Public ─────────────────────────────────────────────────────────────────

  @Get()
  @Public()
  async getUpcomingEvents(
    @Query('district_id') districtId: string,
    @Query('category') category?: string,
  ) {
    if (!districtId) throw new BadRequestException('district_id is required');
    return this.eventService.getUpcomingEvents(districtId, category);
  }

  // NOTE: static routes declared before parameterized /:id to prevent shadowing

  @Post('organisers')
  async onboardOrganiser(@CurrentUser() user: User, @Body() dto: CreateOrganiserDto) {
    return this.organiserService.onboardOrganiser(user.id, dto);
  }

  @Get('organisers/me')
  async getMyOrganiser(@CurrentUser() user: User) {
    return this.organiserService.getOrganiserByUserId(user.id);
  }

  @Post('create')
  async createEvent(@CurrentUser() user: User, @Body() dto: CreateEventDto) {
    return this.eventService.createEvent(user.id, dto);
  }

  @Get('mine')
  async getOrganiserEvents(@CurrentUser() user: User) {
    return this.eventService.getOrganiserEvents(user.id);
  }

  @Post('tickets/purchase')
  async purchaseTicket(@CurrentUser() user: User, @Body() dto: PurchaseTicketDto) {
    return this.ticketService.purchaseTicket(user.id, dto);
  }

  @Get('tickets/mine')
  async getMyTickets(@CurrentUser() user: User) {
    return this.ticketService.getMyTickets(user.id);
  }

  @Post('tickets/scan')
  async scanTicket(@CurrentUser() user: User, @Body() dto: ScanTicketDto) {
    return this.ticketService.scanTicket(user.id, dto);
  }

  @Get(':id')
  @Public()
  async getEventById(@Param('id') id: string) {
    return this.eventService.getEventById(id);
  }

  @Patch(':id')
  async updateEvent(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventService.updateEvent(user.id, id, dto);
  }

  @Post(':id/publish')
  async publishEvent(@CurrentUser() user: User, @Param('id') id: string) {
    return this.eventService.publishEvent(user.id, id);
  }

  @Get(':id/ticket-types')
  @Public()
  async getTicketTypes(@Param('id') id: string) {
    return this.eventService.getTicketTypes(id);
  }

  @Post(':id/ticket-types')
  async addTicketType(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreateTicketTypeDto,
  ) {
    return this.eventService.addTicketType(user.id, id, dto);
  }

  @Get(':id/attendees')
  async getEventAttendees(@CurrentUser() user: User, @Param('id') id: string) {
    return this.ticketService.getEventAttendees(user.id, id);
  }
}
