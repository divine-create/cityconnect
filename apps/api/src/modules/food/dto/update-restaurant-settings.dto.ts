import { IsString, IsOptional, IsBoolean, IsNumber, IsInt, Min, Max, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class OperatingHoursDto {
  @IsInt()
  @Min(0)
  @Max(6)
  day_of_week: number; // 0=Sunday, 6=Saturday

  @IsString()
  open_time: string; // "09:00"

  @IsString()
  close_time: string; // "22:00"

  @IsOptional()
  @IsBoolean()
  is_closed?: boolean;
}

export class UpdateRestaurantSettingsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  cuisine_type?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  logo_url?: string;

  @IsOptional()
  @IsString()
  cover_url?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  prep_time_min?: number;

  @IsOptional()
  @IsBoolean()
  is_open?: boolean;

  @IsOptional()
  @IsString()
  announcement?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  max_orders_hour?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OperatingHoursDto)
  operating_hours?: OperatingHoursDto[];
}
