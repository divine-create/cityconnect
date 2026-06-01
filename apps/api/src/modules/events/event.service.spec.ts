import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EventService } from './event.service';
import { PrismaService } from './prisma.service';
import { OrganiserService } from './organiser.service';
import { EventBus } from '../../platform/event-bus';

const mockPrisma = {
  event: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
  ticketType: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
};

const mockOrganiserService = {
  getOrganiserByUserId: jest.fn(),
};

const mockEventBus = {
  emit: jest.fn().mockResolvedValue(undefined),
};

const organiser = { id: 'org-1', user_id: 'user-1', name: 'Lagos Live' };

describe('EventService', () => {
  let service: EventService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: OrganiserService, useValue: mockOrganiserService },
        { provide: EventBus, useValue: mockEventBus },
      ],
    }).compile();

    service = module.get<EventService>(EventService);
  });

  describe('createEvent', () => {
    const dto = {
      title: 'Felabration',
      description: 'A tribute concert',
      category: 'CONCERT' as any,
      address: 'New Afrika Shrine',
      district_id: 'ikeja-lagos',
      starts_at: '2026-10-15T18:00:00.000Z',
    };

    it('creates an unpublished event linked to the organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      const created = { id: 'event-1', organiser_id: 'org-1', ...dto, is_published: false };
      mockPrisma.event.create.mockResolvedValue(created);

      const result = await service.createEvent('user-1', dto as any);

      expect(mockPrisma.event.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            organiser_id: 'org-1',
            title: 'Felabration',
            is_published: false,
          }),
        }),
      );
      expect(result).toBe(created);
    });

    it('propagates NotFoundException when user is not an organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockRejectedValue(
        new NotFoundException('Not registered as organiser'),
      );

      await expect(service.createEvent('user-1', dto as any)).rejects.toThrow(NotFoundException);
      expect(mockPrisma.event.create).not.toHaveBeenCalled();
    });
  });

  describe('publishEvent', () => {
    const event = {
      id: 'event-1',
      organiser_id: 'org-1',
      title: 'Felabration',
      starts_at: new Date('2026-10-15T18:00:00.000Z'),
      district_id: 'ikeja-lagos',
    };

    it('publishes the event and emits EVENT_CREATED as paid when a ticket has price', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(event);
      mockPrisma.event.update.mockResolvedValue({ ...event, is_published: true });
      mockPrisma.ticketType.findMany.mockResolvedValue([{ price: 5000 }]);

      const result = await service.publishEvent('user-1', 'event-1');

      expect(mockPrisma.event.update).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        data: { is_published: true },
      });
      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'EVENT_CREATED', event_id: 'event-1', is_free: false }),
      );
      expect(result.is_published).toBe(true);
    });

    it('emits EVENT_CREATED as free when there are no ticket types', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(event);
      mockPrisma.event.update.mockResolvedValue({ ...event, is_published: true });
      mockPrisma.ticketType.findMany.mockResolvedValue([]);

      await service.publishEvent('user-1', 'event-1');

      expect(mockEventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'EVENT_CREATED', is_free: true }),
      );
    });

    it('throws NotFoundException when event does not exist', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(null);

      await expect(service.publishEvent('user-1', 'event-1')).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when event belongs to another organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue({ ...event, organiser_id: 'org-OTHER' });

      await expect(service.publishEvent('user-1', 'event-1')).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.event.update).not.toHaveBeenCalled();
    });
  });

  describe('getTicketTypes', () => {
    it('returns ticket types ordered by price asc', async () => {
      const types = [{ id: 'tt-1', price: 0 }, { id: 'tt-2', price: 5000 }];
      mockPrisma.ticketType.findMany.mockResolvedValue(types);

      const result = await service.getTicketTypes('event-1');

      expect(mockPrisma.ticketType.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { event_id: 'event-1' },
          orderBy: { price: 'asc' },
        }),
      );
      expect(result).toBe(types);
    });
  });

  describe('addTicketType', () => {
    const dto = { name: 'Regular', price: 5000, quantity: 100 };
    const event = { id: 'event-1', organiser_id: 'org-1' };

    it('creates a ticket type for the organiser event', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(event);
      const created = { id: 'tt-1', event_id: 'event-1', ...dto };
      mockPrisma.ticketType.create.mockResolvedValue(created);

      const result = await service.addTicketType('user-1', 'event-1', dto);

      expect(mockPrisma.ticketType.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ event_id: 'event-1', name: 'Regular', price: 5000, quantity: 100 }),
        }),
      );
      expect(result).toBe(created);
    });

    it('throws NotFoundException when event does not exist', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(null);

      await expect(service.addTicketType('user-1', 'event-1', dto)).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when event belongs to another organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue({ id: 'event-1', organiser_id: 'org-OTHER' });

      await expect(service.addTicketType('user-1', 'event-1', dto)).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.ticketType.create).not.toHaveBeenCalled();
    });
  });

  describe('updateEvent', () => {
    const event = { id: 'event-1', organiser_id: 'org-1' };

    it('updates only the provided fields', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue(event);
      mockPrisma.event.update.mockResolvedValue({ ...event, title: 'New Title' });

      await service.updateEvent('user-1', 'event-1', { title: 'New Title' } as any);

      expect(mockPrisma.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'event-1' },
          data: { title: 'New Title' },
        }),
      );
    });

    it('throws ForbiddenException when event belongs to another organiser', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      mockPrisma.event.findUnique.mockResolvedValue({ id: 'event-1', organiser_id: 'org-OTHER' });

      await expect(service.updateEvent('user-1', 'event-1', { title: 'x' } as any)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('getUpcomingEvents', () => {
    it('queries published, active, future events in the district', async () => {
      mockPrisma.event.findMany.mockResolvedValue([]);

      await service.getUpcomingEvents('ikeja-lagos');

      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            district_id: 'ikeja-lagos',
            is_published: true,
            is_active: true,
          }),
        }),
      );
    });

    it('applies category filter when provided', async () => {
      mockPrisma.event.findMany.mockResolvedValue([]);

      await service.getUpcomingEvents('ikeja-lagos', 'CONCERT');

      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'CONCERT' }),
        }),
      );
    });
  });

  describe('getEventById', () => {
    it('returns the event when found', async () => {
      const event = { id: 'event-1', organiser: {}, ticket_types: [] };
      mockPrisma.event.findUnique.mockResolvedValue(event);

      const result = await service.getEventById('event-1');

      expect(result).toBe(event);
    });

    it('throws NotFoundException when not found', async () => {
      mockPrisma.event.findUnique.mockResolvedValue(null);

      await expect(service.getEventById('event-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getOrganiserEvents', () => {
    it('returns events for the resolved organiser ordered by starts_at desc', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue(organiser);
      const events = [{ id: 'event-1' }];
      mockPrisma.event.findMany.mockResolvedValue(events);

      const result = await service.getOrganiserEvents('user-1');

      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { organiser_id: 'org-1' },
          orderBy: { starts_at: 'desc' },
        }),
      );
      expect(result).toBe(events);
    });
  });
});
