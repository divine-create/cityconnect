import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { FeedGateway } from './feed.gateway';
import { FeedService } from './feed.service';
import { PrismaService } from './prisma.service';

const mockPrisma = {
  district: { upsert: jest.fn().mockResolvedValue({}) },
  feedEvent: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
};

const mockGateway = {
  emitToDistrict: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string) => {
    if (key === 'LAUNCH_DISTRICT_ID') return 'yaba-lagos';
    return null;
  }),
};

describe('FeedService', () => {
  let service: FeedService;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.district.upsert.mockResolvedValue({});

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeedService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: FeedGateway, useValue: mockGateway },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<FeedService>(FeedService);
  });

  describe('getDistrictFeed', () => {
    const districtId = 'yaba-lagos';
    const now = new Date();

    const makeEvent = (id: string, created_at: Date) => ({
      id,
      district_id: districtId,
      type: 'CITY_NOTICE',
      actor_id: null,
      actor_type: null,
      title: 'Test',
      body: 'Test body',
      image_url: null,
      action_url: null,
      payload: null,
      expires_at: null,
      created_at,
    });

    it('returns events for the correct district only', async () => {
      const events = [makeEvent('1', now)];
      mockPrisma.feedEvent.findMany.mockResolvedValue(events);

      const result = await service.getDistrictFeed(districtId);

      expect(mockPrisma.feedEvent.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ district_id: districtId }),
        }),
      );
      expect(result.events).toEqual(events);
    });

    it('excludes expired events via OR clause', async () => {
      mockPrisma.feedEvent.findMany.mockResolvedValue([]);

      await service.getDistrictFeed(districtId);

      expect(mockPrisma.feedEvent.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: [{ expires_at: null }, { expires_at: { gte: expect.any(Date) } }],
          }),
        }),
      );
    });

    it('returns correct cursor for pagination when has_more is true', async () => {
      const older = new Date(now.getTime() - 1000);
      const oldest = new Date(now.getTime() - 2000);
      // 3 results for a limit-2 query means has_more = true
      mockPrisma.feedEvent.findMany.mockResolvedValue([
        makeEvent('1', now),
        makeEvent('2', older),
        makeEvent('extra', oldest),
      ]);

      const result = await service.getDistrictFeed(districtId, undefined, 2);

      expect(result.has_more).toBe(true);
      expect(result.next_cursor).toBe(older.toISOString());
      expect(result.events).toHaveLength(2);
    });

    it('respects limit param by querying take = limit + 1', async () => {
      mockPrisma.feedEvent.findMany.mockResolvedValue([]);

      await service.getDistrictFeed(districtId, undefined, 10);

      expect(mockPrisma.feedEvent.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 11 }),
      );
    });

    it('returns has_more false and null cursor when results fit within limit', async () => {
      mockPrisma.feedEvent.findMany.mockResolvedValue([makeEvent('1', now)]);

      const result = await service.getDistrictFeed(districtId, undefined, 20);

      expect(result.has_more).toBe(false);
      expect(result.next_cursor).toBeNull();
    });

    it('applies cursor as upper-bound on created_at', async () => {
      const cursor = now.toISOString();
      mockPrisma.feedEvent.findMany.mockResolvedValue([]);

      await service.getDistrictFeed(districtId, cursor);

      expect(mockPrisma.feedEvent.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            created_at: { lt: new Date(cursor) },
          }),
        }),
      );
    });
  });

  describe('createCityNotice', () => {
    const districtId = 'yaba-lagos';
    const dto = {
      district_id: districtId,
      title: 'Test notice',
      body: 'Test body',
      severity: 'info' as const,
    };

    it('saves event to database with correct fields', async () => {
      const saved = {
        id: '1',
        district_id: districtId,
        type: 'CITY_NOTICE',
        title: dto.title,
        body: dto.body,
        created_at: new Date(),
      };
      mockPrisma.feedEvent.create.mockResolvedValue(saved);

      await service.createCityNotice(districtId, dto);

      expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            district_id: districtId,
            type: 'CITY_NOTICE',
            title: dto.title,
            body: dto.body,
          }),
        }),
      );
    });

    it('emits to WebSocket after saving', async () => {
      const saved = {
        id: '1',
        district_id: districtId,
        title: dto.title,
        body: dto.body,
        type: 'CITY_NOTICE',
        created_at: new Date(),
      };
      mockPrisma.feedEvent.create.mockResolvedValue(saved);

      await service.createCityNotice(districtId, dto);

      expect(mockGateway.emitToDistrict).toHaveBeenCalledWith(districtId, saved);
    });

    it('sets expires_at when expires_in_hours is provided', async () => {
      const dtoWithExpiry = { ...dto, expires_in_hours: 2 };
      mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

      await service.createCityNotice(districtId, dtoWithExpiry);

      const call = mockPrisma.feedEvent.create.mock.calls[0][0];
      expect(call.data.expires_at).toBeInstanceOf(Date);
    });

    it('leaves expires_at null when expires_in_hours is not provided', async () => {
      mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

      await service.createCityNotice(districtId, dto);

      const call = mockPrisma.feedEvent.create.mock.calls[0][0];
      expect(call.data.expires_at).toBeNull();
    });
  });
});
