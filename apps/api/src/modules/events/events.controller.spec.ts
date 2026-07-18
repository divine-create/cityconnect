import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as express from 'express';
import * as request from 'supertest';
import { EventsController } from './events.controller';
import { OrganiserService } from './organiser.service';
import { EventService } from './event.service';
import { TicketService } from './ticket.service';
import { IS_PUBLIC_KEY } from '../../core/auth/auth.decorator';

const fakeUser = {
  id: 'user-1',
  phone: '+2348012345678',
  name: null,
  district_id: null,
  is_active: true,
};

class MockJwtGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const auth = (req.headers['authorization'] as string) ?? '';
    if (auth === 'Bearer valid-token') {
      req.user = fakeUser;
      return true;
    }
    throw new UnauthorizedException();
  }
}

const mockOrganiserService = {
  onboardOrganiser: jest.fn(),
  getOrganiserByUserId: jest.fn(),
};

const mockEventService = {
  getUpcomingEvents: jest.fn(),
  createEvent: jest.fn(),
  getOrganiserEvents: jest.fn(),
  getEventById: jest.fn(),
  updateEvent: jest.fn(),
  publishEvent: jest.fn(),
  getTicketTypes: jest.fn(),
  addTicketType: jest.fn(),
};

const mockTicketService = {
  purchaseTicket: jest.fn(),
  getMyTickets: jest.fn(),
  scanTicket: jest.fn(),
  getEventAttendees: jest.fn(),
};

describe('EventsController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        { provide: OrganiserService, useValue: mockOrganiserService },
        { provide: EventService, useValue: mockEventService },
        { provide: TicketService, useValue: mockTicketService },
        Reflector,
        {
          provide: APP_GUARD,
          useFactory: (reflector: Reflector) => new MockJwtGuard(reflector),
          inject: [Reflector],
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.use(express.json());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/events (public)', () => {
    it('returns 200 and delegates with district_id and category', async () => {
      mockEventService.getUpcomingEvents.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/events?district_id=ikeja-lagos&category=CONCERT')
        .expect(200);

      expect(mockEventService.getUpcomingEvents).toHaveBeenCalledWith('ikeja-lagos', 'CONCERT');
    });

    it('returns 400 when district_id is missing', async () => {
      await request(app.getHttpServer()).get('/api/v1/events').expect(400);
    });
  });

  describe('POST /api/v1/events/create', () => {
    const validBody = {
      title: 'Felabration',
      description: 'A tribute concert',
      category: 'CONCERT',
      address: 'New Afrika Shrine',
      district_id: 'ikeja-lagos',
      starts_at: '2026-10-15T18:00:00.000Z',
    };

    it('returns 401 without auth token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/events/create')
        .send(validBody)
        .expect(401);
    });

    it('returns 201 and delegates with user id and dto', async () => {
      mockEventService.createEvent.mockResolvedValue({ id: 'event-1', ...validBody });

      await request(app.getHttpServer())
        .post('/api/v1/events/create')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(201);

      expect(mockEventService.createEvent).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ title: 'Felabration' }),
      );
    });

    it('returns 400 for an invalid body (title too short)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/events/create')
        .set('Authorization', 'Bearer valid-token')
        .send({ ...validBody, title: 'ab' })
        .expect(400);
    });
  });

  describe('POST /api/v1/events/tickets/purchase', () => {
    const validBody = { ticket_type_id: '123e4567-e89b-12d3-a456-426614174000' };

    it('returns 401 without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/events/tickets/purchase')
        .send(validBody)
        .expect(401);
    });

    it('returns 400 when service reports sold out', async () => {
      const { BadRequestException } = await import('@nestjs/common');
      mockTicketService.purchaseTicket.mockRejectedValue(new BadRequestException('Tickets sold out'));

      await request(app.getHttpServer())
        .post('/api/v1/events/tickets/purchase')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(400);
    });

    it('returns 201 on success and delegates with user id', async () => {
      mockTicketService.purchaseTicket.mockResolvedValue({ id: 'ticket-1', status: 'VALID' });

      await request(app.getHttpServer())
        .post('/api/v1/events/tickets/purchase')
        .set('Authorization', 'Bearer valid-token')
        .send(validBody)
        .expect(201);

      expect(mockTicketService.purchaseTicket).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ ticket_type_id: '123e4567-e89b-12d3-a456-426614174000' }),
      );
    });
  });

  describe('POST /api/v1/events/tickets/scan', () => {
    it('returns 400 when service reports already used ticket', async () => {
      const { BadRequestException } = await import('@nestjs/common');
      mockTicketService.scanTicket.mockRejectedValue(new BadRequestException('Ticket already used'));

      await request(app.getHttpServer())
        .post('/api/v1/events/tickets/scan')
        .set('Authorization', 'Bearer valid-token')
        .send({ qr_code: '123e4567-e89b-12d3-a456-426614174001' })
        .expect(400);
    });

    it('returns 201 and delegates with scanner id', async () => {
      mockTicketService.scanTicket.mockResolvedValue({ id: 'ticket-1', status: 'USED' });

      await request(app.getHttpServer())
        .post('/api/v1/events/tickets/scan')
        .set('Authorization', 'Bearer valid-token')
        .send({ qr_code: '123e4567-e89b-12d3-a456-426614174001' })
        .expect(201);

      expect(mockTicketService.scanTicket).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ qr_code: '123e4567-e89b-12d3-a456-426614174001' }),
      );
    });
  });

  describe('GET /api/v1/events/:id (public)', () => {
    it('returns 200 for a valid event id', async () => {
      mockEventService.getEventById.mockResolvedValue({ id: 'event-1', ticket_types: [] });

      await request(app.getHttpServer()).get('/api/v1/events/event-1').expect(200);

      expect(mockEventService.getEventById).toHaveBeenCalledWith('event-1');
    });
  });

  describe('GET /api/v1/events/:id/ticket-types (public)', () => {
    it('returns 200 and delegates the event id', async () => {
      mockEventService.getTicketTypes.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/api/v1/events/event-1/ticket-types')
        .expect(200);

      expect(mockEventService.getTicketTypes).toHaveBeenCalledWith('event-1');
    });
  });

  describe('GET /api/v1/events/organisers/me', () => {
    it('returns the caller organiser when authed', async () => {
      mockOrganiserService.getOrganiserByUserId.mockResolvedValue({ id: 'org-1' });
      await request(app.getHttpServer())
        .get('/api/v1/events/organisers/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200)
        .expect((res) => expect(res.body).toEqual({ id: 'org-1' }));
      expect(mockOrganiserService.getOrganiserByUserId).toHaveBeenCalledWith('user-1');
    });

    it('requires auth', async () => {
      await request(app.getHttpServer()).get('/api/v1/events/organisers/me').expect(401);
    });
  });
});
