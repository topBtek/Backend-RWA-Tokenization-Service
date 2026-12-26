import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { WalletType } from '../../common/enums';
import { Investor } from './investor.entity';

@Entity('investor_wallets')
export class InvestorWallet extends BaseEntity {
  @Index()
  @Column()
  investorId!: string;

  @ManyToOne(() => Investor, (investor) => investor.wallets, { onDelete: 'CASCADE' })
  investor!: Investor;

  @Column()
  address!: string;

  @Column()
  network!: string;

  @Column({ type: 'enum', enum: WalletType, default: WalletType.NON_CUSTODIAL })
  type!: WalletType;

  @Column({ default: true })
  isPrimary!: boolean;

  @Column({ default: true })
  whitelisted!: boolean;

  @Column({ nullable: true })
  label?: string;
}
