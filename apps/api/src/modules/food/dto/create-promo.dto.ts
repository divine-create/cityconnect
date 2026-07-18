import { IsString, IsOptional, IsNumber, IsInt, Min, IsBoolean, IsDateString, IsEnum, MaxLength } from 'class-validator';

export enum PromoDiscountType {
  PERCENT = 'PERCENT',
  FLAT = 'FLAT',
}

export class CreatePromoDto {
  @IsString()
  @MaxLength(30)
  code: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  description?: string;

  @IsEnum(PromoDiscountType)
  discount_type: PromoDiscountType;

  @IsNumber()
  @Min(0)
  discount_value: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_order?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  max_uses?: number;

  @IsOptional()
  @IsDateString()
  valid_from?: string;

  @IsOptional()
  @IsDateString()
  valid_until?: string;
}
