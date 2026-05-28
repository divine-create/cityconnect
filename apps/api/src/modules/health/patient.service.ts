import { Injectable } from '@nestjs/common';
import { PatientProfile } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { UpdatePatientProfileDto } from './dto/update-patient-profile.dto';

@Injectable()
export class PatientService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateProfile(userId: string): Promise<PatientProfile> {
    const existing = await this.prisma.patientProfile.findUnique({ where: { user_id: userId } });
    if (existing) return existing;

    return this.prisma.patientProfile.create({
      data: { user_id: userId, allergies: [], conditions: [] },
    });
  }

  async updateProfile(userId: string, dto: UpdatePatientProfileDto): Promise<PatientProfile> {
    await this.getOrCreateProfile(userId);

    return this.prisma.patientProfile.update({
      where: { user_id: userId },
      data: {
        ...(dto.blood_group !== undefined && { blood_group: dto.blood_group }),
        ...(dto.genotype !== undefined && { genotype: dto.genotype }),
        ...(dto.allergies !== undefined && { allergies: dto.allergies }),
        ...(dto.conditions !== undefined && { conditions: dto.conditions }),
      },
    });
  }
}
