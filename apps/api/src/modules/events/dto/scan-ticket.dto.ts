import { IsString, IsUUID } from 'class-validator';

export class ScanTicketDto {
  @IsString()
  @IsUUID()
  qr_code: string;
}
