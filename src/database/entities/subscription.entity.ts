import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { SubscriptionStatus } from '../../common/enums';
import { Investor } from './investor.entity';
import { Offering } from './offering.entity';

@Entity('subscriptions')
@Index(['offeringId', 'investorId'], { unique: true })
export class Subscription extends BaseEntity {
  @Column()
  offeringId!: string;

  @ManyToOne(() => Offering, (offering) => offering.subscriptions, {
    onDelete: 'CASCADE',
  })
  offering!: Offering;

  @Column()
  investorId!: string;

  @ManyToOne(() => Investor, (investor) => investor.subscriptions, {
    onDelete: 'CASCADE',
  })
  investor!: Investor;

  @Column({ type: 'numeric', precision: 28, scale: 8 })
  amount!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8, default: '0' })
  allocatedAmount!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8, default: '0' })
  tokenQuantity!: string;

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.DRAFT })
  status!: SubscriptionStatus;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @Column({ nullable: true })
  reviewerId?: string;

  @Column({ type: 'timestamptz', nullable: true })
  fundedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  settledAt?: Date;
}
