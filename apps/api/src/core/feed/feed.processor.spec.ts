import { Test, TestingModule } from '@nestjs/testing';
import { Job } from 'bullmq';
import { FeedEventPayload } from '../../platform/event-bus';
import { FeedGateway } from './feed.gateway';
import { FeedProcessor } from './feed.processor';
import { PrismaService } from './prisma.service';

// Prevent @nestjs/bullmq from starting a real Worker during tests
jest.mock('@nestjs/bullmq', () => ({
  Processor: () => () => {},
  WorkerHost: class {},
  InjectQueue: () => () => {},
  BullModule: { registerQueue: jest.fn() },
}));

const mockPrisma = {
  feedEvent: { create: jest.fn() },
};

const mockGateway = {
  emitToDistrict: jest.fn(),
};

function makeJob<T extends FeedEventPayload>(data: T): Job<T> {
  return { data } as Job<T>;
}

describe('FeedProcessor', () => {
  let processor: FeedProcessor;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeedProcessor,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: FeedGateway, useValue: mockGateway },
      ],
    }).compile();

    processor = module.get<FeedProcessor>(FeedProcessor);
  });

  it('transforms STORE_NOW_OPEN into correct title and body', async () => {
    const data: FeedEventPayload = {
      type: 'STORE_NOW_OPEN',
      merchant_id: 'm1',
      merchant_name: 'Shoprite',
      district_id: 'yaba-lagos',
    };
    mockPrisma.feedEvent.create.mockResolvedValue({ id: '1', ...data });

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'Shoprite is now open',
          body: 'Open for business in your area',
        }),
      }),
    );
  });

  it('transforms PROPERTY_LISTED with rooms and formatted rent amount', async () => {
    const data: FeedEventPayload = {
      type: 'PROPERTY_LISTED',
      property_id: 'p1',
      title: '2 Bedroom Flat',
      rent_amount: 150000,
      rooms: 2,
      district_id: 'yaba-lagos',
    };
    mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'New 2-bedroom listing',
        }),
      }),
    );
  });

  it('transforms EVENT_CREATED with free entry distinction', async () => {
    const data: FeedEventPayload = {
      type: 'EVENT_CREATED',
      event_id: 'e1',
      title: 'Tech Meet Lagos',
      starts_at: '2026-06-01T10:00:00Z',
      is_free: true,
      district_id: 'yaba-lagos',
    };
    mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          body: 'Free entry · 2026-06-01T10:00:00Z',
        }),
      }),
    );
  });

  it('transforms EVENT_CREATED with paid entry distinction', async () => {
    const data: FeedEventPayload = {
      type: 'EVENT_CREATED',
      event_id: 'e2',
      title: 'Comedy Night',
      starts_at: '2026-06-02T19:00:00Z',
      is_free: false,
      district_id: 'yaba-lagos',
    };
    mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          body: 'Tickets available · 2026-06-02T19:00:00Z',
        }),
      }),
    );
  });

  it('transforms CITY_NOTICE using title and body directly from payload', async () => {
    const data: FeedEventPayload = {
      type: 'CITY_NOTICE',
      district_id: 'yaba-lagos',
      title: 'Water supply disruption',
      body: 'Water supply interrupted 9am–5pm today',
      severity: 'warning',
    };
    mockPrisma.feedEvent.create.mockResolvedValue({ id: '1' });

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: 'Water supply disruption',
          body: 'Water supply interrupted 9am–5pm today',
        }),
      }),
    );
  });

  it('saves FeedEvent to database with correct district and type', async () => {
    const data: FeedEventPayload = {
      type: 'STORE_NOW_OPEN',
      merchant_id: 'm1',
      merchant_name: 'Shoprite',
      district_id: 'yaba-lagos',
    };
    const saved = { id: 'event-1', district_id: 'yaba-lagos', title: 'Shoprite is now open', body: 'Open for business in your area' };
    mockPrisma.feedEvent.create.mockResolvedValue(saved);

    await processor.process(makeJob(data));

    expect(mockPrisma.feedEvent.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.feedEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          district_id: 'yaba-lagos',
          type: 'STORE_NOW_OPEN',
        }),
      }),
    );
  });

  it('calls gateway.emitToDistrict with the saved event after saving', async () => {
    const data: FeedEventPayload = {
      type: 'STORE_NOW_OPEN',
      merchant_id: 'm1',
      merchant_name: 'Shoprite',
      district_id: 'yaba-lagos',
    };
    const saved = {
      id: 'event-1',
      district_id: 'yaba-lagos',
      type: 'STORE_NOW_OPEN',
      title: 'Shoprite is now open',
      body: 'Open for business in your area',
      created_at: new Date(),
    };
    mockPrisma.feedEvent.create.mockResolvedValue(saved);

    await processor.process(makeJob(data));

    expect(mockGateway.emitToDistrict).toHaveBeenCalledWith('yaba-lagos', saved);
  });
});
