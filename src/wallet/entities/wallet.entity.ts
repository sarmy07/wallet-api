import { Transaction } from 'src/transaction/entities/transaction.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  currency: 'USD';

  @Column()
  balance: number;

  @OneToMany(() => Transaction, (tx) => tx.wallet)
  tx: Transaction[];

  @CreateDateColumn()
  createdAt: Date;
}
