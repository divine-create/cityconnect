import { IsString, IsOptional, IsBoolean, IsNumber, IsEnum } from 'class-validator';
import { ClinicType } from '@prisma/client';

export class CreateClinicDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(ClinicType)
  type?: ClinicType;

  @IsString()
  address: string;

  @IsString()
  district_id: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  logo_url?: string;

  @IsOptional()
  @IsBoolean()
  is_open?: boolean;
}
