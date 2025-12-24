import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { TransactionService } from 'src/transaction/transaction.service';
import { TransactionType } from 'src/transaction/entities/transaction.entity';
import { TransferDto } from './dto/transfer.dto';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly wallertRepo: Repository<Wallet>,
    private readonly txService: TransactionService,
  ) {}

  async createWallet(dto: CreateWalletDto) {
    const wallet = this.wallertRepo.create({
      ...dto,
      balance: 0,
    });
    return await this.wallertRepo.save(wallet);
  }

  async findAll() {
    return await this.wallertRepo.find();
  }

  async getWallet(id: string) {
    const wallet = await this.wallertRepo.findOne({
      where: {
        id,
      },
      relations: {
        tx: true,
      },
    });
    if (!wallet) throw new NotFoundException('wallet not found');
    return wallet;
  }

  async fundWallet(walletId: string, amount: number) {
    const wallet = await this.getWallet(walletId);
    if (!wallet) throw new NotFoundException('wallet not found');

    wallet.balance = Number(wallet.balance) + amount;
    await this.wallertRepo.save(wallet);

    const tx = await this.txService.create({
      wallet,
      amount,
      type: TransactionType.FUND,
    });

    await this.txService.save(tx);
    return wallet;
  }

  async transfer(dto: TransferDto) {
    if (dto.fromWalletId === dto.toWalletId)
      throw new BadRequestException('you cannot transfer to the same wallet');

    const sender = await this.wallertRepo.findOne({
      where: {
        id: dto.fromWalletId,
      },
    });

    const receiver = await this.wallertRepo.findOne({
      where: {
        id: dto.toWalletId,
      },
    });

    if (!sender || !receiver) throw new NotFoundException('wallert not found');

    if (Number(sender.balance) < dto.amount) {
      throw new BadRequestException('insufficient balance');
    }

    sender.balance = Number(sender.balance) - dto.amount;
    receiver.balance = Number(receiver.balance) + dto.amount;

    await this.wallertRepo.save(sender);
    await this.wallertRepo.save(receiver);

    const txOut = this.txService.create({
      wallet: sender,
      amount: dto.amount,
      type: TransactionType.TRANSFER_OUT,
      relatedWalletId: receiver.id,
    });

    const txIn = this.txService.create({
      wallet: receiver,
      amount: dto.amount,
      type: TransactionType.TRANSFER_IN,
      relatedWalletId: sender.id,
    });

    await this.txService.save([txOut, txIn]);
    return { sender, receiver };
  }

  update(id: number, updateWalletDto: UpdateWalletDto) {
    return `This action updates a #${id} wallet`;
  }

  remove(id: number) {
    return `This action removes a #${id} wallet`;
  }
}
