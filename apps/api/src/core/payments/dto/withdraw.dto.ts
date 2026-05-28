import { IsString, IsNumber, IsPositive } from 'class-validator';

export class WithdrawDto {
  @IsString()
  bank_code: string;

  @IsString()
  account_number: string;

  @IsNumber()
  @IsPositive()
  amount: number;
}
