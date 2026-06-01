import { Test, TestingModule } from '@nestjs/testing';
import { PatientService } from './patient.service';
import { PrismaService } from './prisma.service';

const mockPrisma = {
  patientProfile: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};

describe('PatientService', () => {
  let service: PatientService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<PatientService>(PatientService);
  });

  describe('getOrCreateProfile', () => {
    it('returns the existing profile without creating', async () => {
      const existing = { id: 'profile-1', user_id: 'user-1' };
      mockPrisma.patientProfile.findUnique.mockResolvedValue(existing);

      const result = await service.getOrCreateProfile('user-1');

      expect(result).toBe(existing);
      expect(mockPrisma.patientProfile.create).not.toHaveBeenCalled();
    });

    it('creates an empty profile when none exists', async () => {
      mockPrisma.patientProfile.findUnique.mockResolvedValue(null);
      const created = { id: 'profile-1', user_id: 'user-1', allergies: [], conditions: [] };
      mockPrisma.patientProfile.create.mockResolvedValue(created);

      const result = await service.getOrCreateProfile('user-1');

      expect(mockPrisma.patientProfile.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ user_id: 'user-1', allergies: [], conditions: [] }),
        }),
      );
      expect(result).toBe(created);
    });
  });

  describe('updateProfile', () => {
    it('ensures a profile exists then updates only provided fields', async () => {
      mockPrisma.patientProfile.findUnique.mockResolvedValue({ id: 'profile-1', user_id: 'user-1' });
      const updated = { id: 'profile-1', user_id: 'user-1', blood_group: 'O+' };
      mockPrisma.patientProfile.update.mockResolvedValue(updated);

      const result = await service.updateProfile('user-1', { blood_group: 'O+' });

      expect(mockPrisma.patientProfile.update).toHaveBeenCalledWith({
        where: { user_id: 'user-1' },
        data: { blood_group: 'O+' },
      });
      expect(result).toBe(updated);
    });

    it('creates the profile first when one does not yet exist', async () => {
      mockPrisma.patientProfile.findUnique.mockResolvedValue(null);
      mockPrisma.patientProfile.create.mockResolvedValue({ id: 'profile-1', user_id: 'user-1' });
      mockPrisma.patientProfile.update.mockResolvedValue({ id: 'profile-1', genotype: 'AA' });

      await service.updateProfile('user-1', { genotype: 'AA' });

      expect(mockPrisma.patientProfile.create).toHaveBeenCalled();
      expect(mockPrisma.patientProfile.update).toHaveBeenCalledWith({
        where: { user_id: 'user-1' },
        data: { genotype: 'AA' },
      });
    });
  });
});
