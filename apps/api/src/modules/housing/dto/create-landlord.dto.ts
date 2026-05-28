import { IsOptional, IsString } from 'class-validator';

export class CreateLandlordDto {
  @IsOptional()
  @IsString()
  business_name?: string;
}
