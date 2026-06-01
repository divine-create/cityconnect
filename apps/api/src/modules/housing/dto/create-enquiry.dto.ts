import { IsString, IsUUID, IsOptional } from 'class-validator';

export class CreateEnquiryDto {
  @IsString()
  @IsUUID()
  property_id: string;

  @IsOptional()
  @IsString()
  message?: string;
}
