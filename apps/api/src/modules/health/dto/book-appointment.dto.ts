import { IsString, IsOptional, IsNumber, Min } from 'class-validator';

export class BookAppointmentDto {
  @IsString()
  doctor_id: string;

  @IsString()
  slot_id: string;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fee?: number;
}
