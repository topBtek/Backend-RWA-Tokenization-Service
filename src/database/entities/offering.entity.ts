import { Column, Entity, Index, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { OfferingStatus, OfferingType } from '../../common/enums';
import { Asset } from './asset.entity';
import { OfferingRule } from './offering-rule.entity';
import { Subscription } from './subscription.entity';
import { TokenClass } from './token-class.entity';

@Entity('offerings')
export class Offering extends BaseEntity {
  @Column()
  name!: string;

  @Index()
  @Column()
  assetId!: string;

  @ManyToOne(() => Asset, (asset) => asset.offerings, { onDelete: 'CASCADE' })
  asset!: Asset;

  @Column({ type: 'enum', enum: OfferingType })
  type!: OfferingType;

  @Column({ type: 'enum', enum: OfferingStatus, default: OfferingStatus.DRAFT })
  status!: OfferingStatus;

  @Column({ type: 'numeric', precision: 28, scale: 8 })
  targetRaise!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8, default: '0' })
  amountRaised!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8 })
  minTicket!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8 })
  maxTicket!: string;

  @Column({ length: 3, default: 'USD' })
  currency!: string;

  @Column({ type: 'int', default: 99 })
  maxInvestors!: number;

  @Column({ type: 'int', default: 0 })
  investorCount!: number;

  @Column({ type: 'timestamptz' })
  opensAt!: Date;

  @Column({ type: 'timestamptz' })
  closesAt!: Date;

  @Column({ type: 'int', default: 365 })
  lockupDays!: number;

  @Column({ type: 'simple-array', default: '' })
  eligibleCountries!: string[];

  @Column({ default: true })
  accreditedOnly!: boolean;

  @Column({ nullable: true })
  reviewerId?: string;

  @OneToMany(() => OfferingRule, (rule) => rule.offering)
  rules!: OfferingRule[];

  @OneToMany(() => Subscription, (sub) => sub.offering)
  subscriptions!: Subscription[];

  @OneToMany(() => TokenClass, (token) => token.offering)
  tokenClasses!: TokenClass[];
}
