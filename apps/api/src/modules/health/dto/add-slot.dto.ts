import { IsString, IsDateString } from 'class-validator';

export class AddSlotDto {
  @IsString()
  doctor_id: string;

  @IsDateString()
  date: string;

  @IsString()
  start_time: string;

  @IsString()
  end_time: string;
}
