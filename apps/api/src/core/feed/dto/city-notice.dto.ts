import { IsEnum, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class CityNoticeDto {
  @IsString()
  district_id: string;

  @IsString()
  @MaxLength(100)
  title: string;

  @IsString()
  @MaxLength(300)
  body: string;

  @IsEnum(['info', 'warning', 'urgent'])
  severity: 'info' | 'warning' | 'urgent';

  @IsOptional()
  @IsNumber()
  expires_in_hours?: number;
}
