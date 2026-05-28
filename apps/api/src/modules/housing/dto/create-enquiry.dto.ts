import { IsString, IsUUID } from 'class-validator';

export class CreateEnquiryDto {
  @IsString()
  @IsUUID()
  property_id: string;
}
