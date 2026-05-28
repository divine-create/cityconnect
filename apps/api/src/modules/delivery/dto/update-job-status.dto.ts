import { IsString, IsIn } from 'class-validator';

export class UpdateJobStatusDto {
  @IsString()
  @IsIn(['PICKED_UP', 'DELIVERED', 'CANCELLED'])
  status: string;
}
