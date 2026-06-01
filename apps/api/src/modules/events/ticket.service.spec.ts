import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from '../../core/payments/payments.service';
import { OrganiserService } from './organiser.service';
import { EventBus } from '../../platform/event-bus';

const mockPrisma = {
  ticketType: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  ticket: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  ticketScan: {
    create: jest.fn(),
  },
  event: {
    findUnique: jest.fn(),
  },
  $transaction: jest.fn(),
};

const mockPayments = {
  getWallet: jest.fn(),
  debitWallet: jest.fn(),
};

const mockOrganiserService = {
  getOrganiserByUserId: jest.fn(),
};

const mockEventBus = {
  emit: jest.fn().mockResolvedValue(undefined),
};

describe('TicketService', () => {
  let service: TicketService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PaymentsService, useValue: mockPayments },
        { provide: OrganiserService, useValue: mockOrganiserService },
        { provide: EventBus, useValue: mockEventBus },
      ],
    }).compile();

    service = module.get<TicketService>(TicketService);
  });

  describe('purchaseTicket', () => {
    const dto = { ticket_type_id: 'tt-1' };

    const makeTicketType = (overrides: any = {}) => ({
      id: 'tt-1',
      event_id: 'event-1',
      price: 5000,
      quantity: 100,
      sold: 0,
      event: {
        id: 'event-1',
        title: 'Felabration',
        is_published: true,
        district_id: 'ikeja-lagos',
      },
      ...overrides,
    });

    it('throws NotFoundException when ticket type does not exist', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(null);

      await expect(service.purchaseTicket('buyer-1', dto)).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when event is not published', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(
        makeTicketType({ event: { is_published: false, title: 'X', district_id: 'd' } }),
      );

      await expect(service.purchaseTicket('buyer-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when tickets are sold out', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(
        makeTicketType({ quantity: 10, sold: 10 }),
      );

      await expect(service.purchaseTicket('buyer-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('debits buyer wallet for a paid ticket inside the transaction', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(makeTicketType());
      mockPayments.getWallet.mockResolvedValue({ id: 'wallet-1' });
      mockPayments.debitWallet.mockResolvedValue({});

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          ticketType: { update: jest.fn().mockResolvedValue({}) },
          ticket: { create: jest.fn().mockResolvedValue({ id: 'ticket-1' }) },
        };
        return cb(tx);
      });

      const result = await service.purchaseTicket('buyer-1', dto);

      expect(mockPayments.getWallet).toHaveBeenCalledWith('buyer-1');
      expect(mockPayments.debitWallet).toHaveBeenCalledWith(
        'wallet-1',
        5000,
        expect.stringContaining('Felabration'),
        expect.objectContaining({ ticket_id: 'ticket-1', event_id: 'event-1' }),
      );
      expect(result).toEqual({ id: 'ticket-1' });
    });

    it('does not debit wallet for a free ticket', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(makeTicketType({ price: 0 }));

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          ticketType: { update: jest.fn().mockResolvedValue({}) },
          ticket: { create: jest.fn().mockResolvedValue({ id: 'ticket-1' }) },
        };
        return cb(tx);
      });

      await service.purchaseTicket('buyer-1', dto);

      expect(mockPayments.debitWallet).not.toHaveBeenCalled();
    });

    it('emits EVENT_SELLING_FAST when remaining tickets fall below the 20% threshold', async () => {
      // quantity 10, sold 9 → remaining after purchase = 0, threshold = floor(10*0.2)=2
      mockPrisma.ticketType.findUnique.mockResolvedValue(
        makeTicketType({ price: 0, quantity: 10, sold: 9 }),
      );
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          ticketType: { update: jest.fn().mockResolvedValue({}) },
          ticket: { create: jest.fn().mockResolvedValue({ id: 'ticket-1' }) },
        };
        return cb(tx);
      });

      await service.purchaseTicket('buyer-1', dto);

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'EVENT_SELLING_FAST', event_id: 'event-1', tickets_left: 0 }),
      );
    });

    it('does not emit EVENT_SELLING_FAST when plenty of tickets remain', async () => {
      mockPrisma.ticketType.findUnique.mockResolvedValue(
        makeTicketType({ price: 0, quantity: 100, sold: 0 }),
      );
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          ticketType: { update: jest.fn().mockResolvedValue({}) },
          ticket: { create: jest.fn().mockResolvedValue({ id: 'ticket-1' }) },
        };
        return cb(tx);
      });

      await service.purchaseTicket('buyer-1', dto);

      expect(mockEventBus.emit).not.toHaveBeenCalled();
    });
  });

  describe('scanTicket', () => {
    const dto = { qr_code: 'qr-123' };

    const makeTicket = (overrides: any = {}) => ({
      id: 'ticket-1',
      status: 'VALID',
      ticket_type: {
        event: {
          organiser: { user_id: 'scanner-1' },
        },
      },
      ...overrides,
    });

    it('throws NotFoundException when ticket not found', async () => {
      mockPrisma.ticket.findUnique.mockResolvedValue(null);

      await expect(service.scanTicket('scanner-1', dto)).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when ticket already used', async () => {
      mockPrisma.ticket.findUnique.mockResolvedValue(makeTicket({ status: 'USED' }));

      await expect(service.scanTicket('scanner-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('throws ForbiddenException when scanner is not the event organiser', async () => {
      mockPrisma.ticket.findUnique.mockResolvedValue(
        makeTicket({ ticket_type: { event: { organiser: { user_id: 'someone-else' } } } }),
      );

      await expect(service.scanTicket('scanner-1', dto)).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.ticketScan.create).not.toHaveBeenCalled();
    });

    it('records the scan and marks the ticket USED', async () => {
      mockPrisma.ticket.findUnique.mockResolvedValue(makeTicket());
      mockPrisma.ticketScan.create.mockResolvedValue({});
      mockPrisma.ticket.update.mockResolvedValue({ id: 'ticket-1', status: 'USED' });

      const result = await service.scanTicket('scanner-1', dto);

      expect(mockPrisma.ticketScan.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ ticket_id: 'ticket-1', scanned_by: 'scanner-1' }),
        }),
      );
      expect(mockPrisma.ticket.update).toHaveBeenCalledWith({
        where: { id: 'ticket-1' },
        data: { status: 'USED' },
      });
      expect(result.status).toBe('USED');
    });
  });

  describe('getMyTickets', () => {
    it('returns tickets for the buyer ordered by purchased_at desc', async () => {
      const tickets = [{ id: 'ticket-1' }];
      mockPrisma.ticket.findMany.mockResolvedValue(tickets);

      const result = await service.getMyTickets('buyer-1');

      expect(mockPrisma.ticket.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { buyer_id: 'buyer-1' },
          orderBy: { purchased_at: 'desc' },
        }),
      );
      expect(result).toBe(tickets);
    });
  });

  describe('getEventAttendees', () => {
    const organiser = { id: 'org-1', user_id: 'user-1' };

    it('throws NotFoundException when event not found', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(null);

      await expect(service.getEventAttendees('user-1', 'event-1')).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when event belongs to another organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue({ id: 'event-1', organiser_id: 'org-OTHER' });

      await expect(service.getEventAttendees('user-1', 'event-1')).rejects.toThrow(ForbiddenException);
    });

    it('returns attendees for the organiser event', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue({ id: 'event-1', organiser_id: 'org-1' });
      const attendees = [{ id: 'ticket-1' }];
      mockPrisma.ticket.findMany.mockResolvedValue(attendees);

      const result = await service.getEventAttendees('user-1', 'event-1');

      expect(mockPrisma.ticket.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { ticket_type: { event_id: 'event-1' } },
        }),
      );
      expect(result).toBe(attendees);
    });
  });
});
