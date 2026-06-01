import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { FoodOrderStatus } from '@prisma/client';

export class UpdateFoodOrderStatusDto {
  @IsEnum(FoodOrderStatus)
  status: FoodOrderStatus;

  // Used when rejecting/cancelling an order; stored as cancel_reason.
  @IsOptional()
  @IsString()
  @MaxLength(280)
  reason?: string;
}
