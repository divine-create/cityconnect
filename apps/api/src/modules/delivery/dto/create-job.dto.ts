import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateJobDto {
  @IsString()
  source_module: string;

  @IsString()
  source_order_id: string;

  @IsString()
  pickup_address: string;

  @IsOptional()
  @IsNumber()
  pickup_lat?: number;

  @IsOptional()
  @IsNumber()
  pickup_lng?: number;

  @IsString()
  dropoff_address: string;

  @IsOptional()
  @IsNumber()
  dropoff_lat?: number;

  @IsOptional()
  @IsNumber()
  dropoff_lng?: number;

  @IsString()
  customer_id: string;

  @IsOptional()
  @IsString()
  customer_phone?: string;

  @IsOptional()
  @IsNumber()
  fee?: number;
}
