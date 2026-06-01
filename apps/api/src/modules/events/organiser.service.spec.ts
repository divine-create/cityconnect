import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { OrganiserService } from './organiser.service';
import { PrismaService } from './prisma.service';

const mockPrisma = {
  organiser: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

describe('OrganiserService', () => {
  let service: OrganiserService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganiserService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<OrganiserService>(OrganiserService);
  });

  describe('onboardOrganiser', () => {
    const dto = { name: 'Lagos Live', bio: 'We throw parties' };

    it('returns existing organiser without creating a new one', async () => {
      const existing = { id: 'org-1', user_id: 'user-1', name: 'Lagos Live' };
      mockPrisma.organiser.findUnique.mockResolvedValue(existing);

      const result = await service.onboardOrganiser('user-1', dto);

      expect(result).toBe(existing);
      expect(mockPrisma.organiser.create).not.toHaveBeenCalled();
    });

    it('creates organiser linked to userId when none exists', async () => {
      mockPrisma.organiser.findUnique.mockResolvedValue(null);
      const created = { id: 'org-1', user_id: 'user-1', name: 'Lagos Live', bio: 'We throw parties' };
      mockPrisma.organiser.create.mockResolvedValue(created);

      const result = await service.onboardOrganiser('user-1', dto);

      expect(mockPrisma.organiser.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ user_id: 'user-1', name: 'Lagos Live', bio: 'We throw parties' }),
        }),
      );
      expect(result).toBe(created);
    });
  });

  describe('getOrganiserByUserId', () => {
    it('returns organiser for valid userId', async () => {
      const organiser = { id: 'org-1', user_id: 'user-1' };
      mockPrisma.organiser.findUnique.mockResolvedValue(organiser);

      const result = await service.getOrganiserByUserId('user-1');

      expect(result).toBe(organiser);
      expect(mockPrisma.organiser.findUnique).toHaveBeenCalledWith({ where: { user_id: 'user-1' } });
    });

    it('throws NotFoundException when not registered as organiser', async () => {
      mockPrisma.organiser.findUnique.mockResolvedValue(null);

      await expect(service.getOrganiserByUserId('user-1')).rejects.toThrow(NotFoundException);
    });
  });
});
