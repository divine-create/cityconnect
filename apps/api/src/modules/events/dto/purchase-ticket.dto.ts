import { IsString, IsUUID } from 'class-validator';

export class PurchaseTicketDto {
  @IsString()
  @IsUUID()
  ticket_type_id: string;
}
