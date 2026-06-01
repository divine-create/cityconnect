import { IsInt, Min, Max } from 'class-validator';

export class PauseOrdersDto {
  // How long to stop accepting new orders before auto-resuming.
  @IsInt()
  @Min(1)
  @Max(240)
  minutes: number;
}
