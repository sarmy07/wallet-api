import { IsNumber, IsPositive, IsUUID } from 'class-validator';

export class TransferDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsUUID()
  fromWalletId: string;

  @IsUUID()
  toWalletId: string;
}
