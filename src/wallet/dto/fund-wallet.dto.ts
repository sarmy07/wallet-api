import { IsNumber, IsPositive } from 'class-validator';

export class FundWalletDto {
  @IsPositive()
  @IsNumber()
  amount: number;
}
