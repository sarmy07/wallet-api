import { Test, TestingModule } from '@nestjs/testing';
import { WalletService } from './wallet.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Wallet } from './entities/wallet.entity';
import { Repository } from 'typeorm';
import { TransactionService } from 'src/transaction/transaction.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TransactionType } from 'src/transaction/entities/transaction.entity';

describe('WalletService', () => {
  let service: WalletService;
  let walletRepo: Repository<Wallet>;
  let txService: TransactionService;

  const mockWalletRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockTxService = {
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletService,
        {
          provide: getRepositoryToken(Wallet),
          useValue: mockWalletRepo,
        },
        {
          provide: TransactionService,
          useValue: mockWalletRepo,
        },
      ],
    }).compile();

    service = module.get<WalletService>(WalletService);
    walletRepo = module.get<Repository<Wallet>>(getRepositoryToken(Wallet));
    txService: module.get(TransactionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a wallet', async () => {
    const dto = {
      currency: 'usd',
    } as any;

    const wallet = {
      currency: 'usd',
      balance: 0,
    };

    mockWalletRepo.create.mockReturnValue(wallet);
    mockWalletRepo.save().mockResolvedValue(wallet);

    const result = await service.create(dto);
    expect(mockWalletRepo.create).toHaveBeenCalledWith({
      ...dto,
      balance: 0,
    });
    expect(result.balance).toBe(0);
  });

  it('should return a wallet with transactions', async () => {
    const wallet = {
      currency: 'usd',
      balance: 100,
      tx: [],
    };

    mockWalletRepo.findOne.mockResolvedValue(wallet);

    const result = await service.getWallet('wallet-1');
    expect(result).toEqual(wallet);
  });

  it('should throw error if wallet does not exits', async () => {
    mockWalletRepo.findOne.mockResolvedValue(null);

    await expect(service.getWallet('bad-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should fund wallet and create transaction', async () => {
    const wallet = { id: 'wallet-1', balance: 100 };

    jest.spyOn(service, 'getWallet').mockResolvedValue(wallet as Wallet);
    mockWalletRepo.save.mockResolvedValue(wallet);
    mockTxService.create.mockReturnValue({ id: 'tx-1' });
    mockTxService.save.mockResolvedValue({});

    const result = await service.fundWallet('wallet-1', 50);

    expect(result.balance).toBe(150);
    expect(mockTxService.create).toHaveBeenCalledWith({
      wallet,
      amount: 50,
      type: TransactionType.FUND,
    });
  });

  it('should transfer funds between wallets', async () => {
    const sender = { id: 'w1', balance: 200 };
    const receiver = { id: 'w2', balance: 50 };

    mockWalletRepo.findOne
      .mockResolvedValueOnce(sender as Wallet)
      .mockResolvedValueOnce(receiver as Wallet);

    mockWalletRepo.save.mockResolvedValue({});
    mockTxService.create.mockImplementation((dto) => dto);
    mockTxService.save.mockResolvedValue({});

    const result = await service.transfer({
      fromWalletId: 'w1',
      toWalletId: 'w2',
      amount: 100,
    });

    expect(sender.balance).toBe(100);
    expect(receiver.balance).toBe(150);
    expect(result.sender).toBe(sender);
    expect(result.receiver).toBe(receiver);
  });

  it('should not allow transfer to same wallet', async () => {
    await expect(
      service.transfer({
        fromWalletId: 'w1',
        toWalletId: 'w1',
        amount: 10,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw if sender has insufficient balance', async () => {
    const sender = { id: 'w1', balance: 10 };
    const receiver = { id: 'w2', balance: 50 };

    mockWalletRepo.findOne
      .mockResolvedValueOnce(sender as Wallet)
      .mockResolvedValueOnce(receiver as Wallet);

    await expect(
      service.transfer({
        fromWalletId: 'w1',
        toWalletId: 'w2',
        amount: 100,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
