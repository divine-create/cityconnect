import { IsString, IsUUID } from 'class-validator';

export class PayRentDto {
  @IsString()
  @IsUUID()
  tenancy_id: string;

  @IsString()
  month: string;
}
