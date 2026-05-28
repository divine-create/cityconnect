import { IsString, IsOptional, MinLength } from 'class-validator';

export class RegisterRiderDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @IsString()
  district_id: string;
}
