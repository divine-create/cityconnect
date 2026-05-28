import { IsDateString, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsString()
  address: string;

  @IsString()
  district_id: string;

  @IsDateString()
  starts_at: Date;

  @IsOptional()
  @IsDateString()
  ends_at?: Date;

  @IsOptional()
  @IsUrl()
  cover_url?: string;
}
