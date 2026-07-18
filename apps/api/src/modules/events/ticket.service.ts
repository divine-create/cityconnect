import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { EventBus } from '../../platform/event-bus';
import { OrganiserService } from './organiser.service';
import { PurchaseTicketDto } from './dto/purchase-ticket.dto';
import { ScanTicketDto } from './dto/scan-ticket.dto';

@Injectable()
export class TicketService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
    private readonly organiserService: OrganiserService,
    private readonly eventBus: EventBus,
  ) {}

  async purchaseTicket(buyerId: string, dto: PurchaseTicketDto): Promise<any> {
    const ticketType = await this.prisma.ticketType.findUnique({
      where: { id: dto.ticket_type_id },
      include: { event: { include: { organiser: true } } },
    });
    if (!ticketType) throw new NotFoundException('Ticket type not found');
    if (!ticketType.event.is_published) throw new BadRequestException('Event is not published');
    if (ticketType.sold >= ticketType.quantity) throw new BadRequestException('Tickets sold out');

    const price = Number(ticketType.price);
    const qrCode = randomUUID();

    const ticket = await this.prisma.$transaction(async (tx) => {
      await tx.ticketType.update({
        where: { id: dto.ticket_type_id },
        data: { sold: { increment: 1 } },
      });

      const newTicket = await tx.ticket.create({
        data: {
          ticket_type_id: dto.ticket_type_id,
          buyer_id: buyerId,
          qr_code: qrCode,
          status: 'VALID',
        },
      });

      if (price > 0) {
        const wallet = await this.paymentsService.getWallet(buyerId);
        await this.paymentsService.debitWallet(
          wallet.id,
          price,
          `Ticket purchase: ${ticketType.event.title}`,
          { ticket_id: newTicket.id, event_id: ticketType.event_id },
        );

        const organiserWallet = await this.paymentsService.getWallet(ticketType.event.organiser.user_id);
        const commission = price * 0.05; // 5% platform commission
        await this.paymentsService.creditWallet(
          organiserWallet.id,
          price - commission,
          `Ticket sold: ${ticketType.event.title}`,
          { ticket_id: newTicket.id, event_id: ticketType.event_id, commission },
        );
      }

      return newTicket;
    });

    const remaining = ticketType.quantity - ticketType.sold - 1;
    const threshold = Math.floor(ticketType.quantity * 0.2);
    if (remaining < threshold) {
      await this.eventBus.emit({
        type: 'EVENT_SELLING_FAST',
        event_id: ticketType.event_id,
        title: ticketType.event.title,
        tickets_left: remaining,
        district_id: ticketType.event.district_id,
      });
    }

    return ticket;
  }

  async scanTicket(scannerId: string, dto: ScanTicketDto): Promise<any> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { qr_code: dto.qr_code },
      include: { ticket_type: { include: { event: { include: { organiser: true } } } } },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    if (ticket.status !== 'VALID') throw new BadRequestException('Ticket already used');

    if (ticket.ticket_type.event.organiser.user_id !== scannerId) {
      throw new ForbiddenException('Not authorised to scan this ticket');
    }

    await this.prisma.ticketScan.create({
      data: { ticket_id: ticket.id, scanned_by: scannerId },
    });

    return this.prisma.ticket.update({
      where: { id: ticket.id },
      data: { status: 'USED' },
    });
  }

  async getMyTickets(buyerId: string): Promise<any[]> {
    return this.prisma.ticket.findMany({
      where: { buyer_id: buyerId },
      include: { ticket_type: { include: { event: true } } },
      orderBy: { purchased_at: 'desc' },
    });
  }

  async getEventAttendees(userId: string, eventId: string): Promise<any[]> {
    const organiser = await this.organiserService.getOrganiserByUserId(userId);
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.organiser_id !== organiser.id) throw new ForbiddenException('Event does not belong to you');

    return this.prisma.ticket.findMany({
      where: { ticket_type: { event_id: eventId } },
      include: { ticket_type: true },
    });
  }
}
