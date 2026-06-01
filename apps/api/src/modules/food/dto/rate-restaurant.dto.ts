import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';

export class RateRestaurantDto {
  @IsString()
  order_id: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  // Optional separate rating for the delivery experience.
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  delivery_rating?: number;

  @IsOptional()
  @IsString()
  comment?: string;
}
