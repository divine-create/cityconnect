import { IsBoolean } from 'class-validator';

export class ToggleItemAvailabilityDto {
  @IsBoolean()
  is_available: boolean;
}
