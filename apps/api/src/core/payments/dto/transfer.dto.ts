import { IsString, IsNumber, IsPositive, MinLength } from 'class-validator';

export class TransferDto {
  @IsString()
  to_wallet_id: string;

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @MinLength(1)
  description: string;
}
