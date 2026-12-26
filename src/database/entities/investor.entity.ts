import { Column, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import {
  AccreditationStatus,
  InvestorType,
  KycStatus,
} from '../../common/enums';
import { User } from './user.entity';
import { InvestorWallet } from './investor-wallet.entity';
import { KycCase } from './kyc-case.entity';
import { Subscription } from './subscription.entity';
import { TokenHolding } from './token-holding.entity';

@Entity('investors')
export class Investor extends BaseEntity {
  @Index({ unique: true })
  @Column()
  userId!: string;

  @OneToOne(() => User, (user) => user.investor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'enum', enum: InvestorType })
  type!: InvestorType;

  @Column()
  legalName!: string;

  @Column({ length: 2 })
  country!: string;

  @Column({ nullable: true })
  taxId?: string;

  @Column({ type: 'enum', enum: KycStatus, default: KycStatus.NOT_STARTED })
  kycStatus!: KycStatus;

  @Column({
    type: 'enum',
    enum: AccreditationStatus,
    default: AccreditationStatus.UNKNOWN,
  })
  accreditationStatus!: AccreditationStatus;

  @Column({ type: 'date', nullable: true })
  accreditationExpiresAt?: string;

  @Column({ type: 'simple-array', default: '' })
  allowedJurisdictions!: string[];

  @Column({ default: false })
  sanctionsHit!: boolean;

  @Column({ default: false })
  pepFlag!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @OneToMany(() => InvestorWallet, (wallet) => wallet.investor)
  wallets!: InvestorWallet[];

  @OneToMany(() => KycCase, (kyc) => kyc.investor)
  kycCases!: KycCase[];

  @OneToMany(() => Subscription, (sub) => sub.investor)
  subscriptions!: Subscription[];

  @OneToMany(() => TokenHolding, (holding) => holding.investor)
  holdings!: TokenHolding[];
}
