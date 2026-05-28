import { IsBoolean } from 'class-validator';

export class UpdateRiderStatusDto {
  @IsBoolean()
  is_online: boolean;
}
