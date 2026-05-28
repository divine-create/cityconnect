import { IsArray, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  @MinLength(5)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  type: string;

  @IsNumber()
  @Min(1000)
  rent_amount: number;

  @IsOptional()
  @IsString()
  rent_period?: string;

  @IsNumber()
  @Min(1)
  rooms: number;

  @IsOptional()
  @IsNumber()
  bathrooms?: number;

  @IsString()
  address: string;

  @IsString()
  district_id: string;

  @IsOptional()
  @IsArray()
  amenities?: string[];
}
