import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdatePatientProfileDto {
  @IsOptional()
  @IsString()
  blood_group?: string;

  @IsOptional()
  @IsString()
  genotype?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  conditions?: string[];
}
