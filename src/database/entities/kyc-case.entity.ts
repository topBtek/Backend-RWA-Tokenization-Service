import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { KycStatus } from '../../common/enums';
import { Investor } from './investor.entity';

@Entity('kyc_cases')
export class KycCase extends BaseEntity {
  @Index()
  @Column()
  investorId!: string;

  @ManyToOne(() => Investor, (investor) => investor.kycCases, { onDelete: 'CASCADE' })
  investor!: Investor;

  @Column({ type: 'enum', enum: KycStatus, default: KycStatus.PENDING })
  status!: KycStatus;

  @Column({ default: 'internal' })
  provider!: string;

  @Column({ nullable: true })
  externalReference?: string;

  @Column({ type: 'jsonb', nullable: true })
  screeningResult?: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ nullable: true })
  reviewerId?: string;

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt?: Date;
}
