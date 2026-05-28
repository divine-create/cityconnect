import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';
import { MerchantCategory } from '@prisma/client';

export class CreateMerchantDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(MerchantCategory)
  category: MerchantCategory;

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
