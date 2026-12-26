import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { TransferStatus } from '../../common/enums';
import { TokenClass } from './token-class.entity';

@Entity('transfer_requests')
export class TransferRequest extends BaseEntity {
  @Index()
  @Column()
  tokenClassId!: string;

  @ManyToOne(() => TokenClass, (token) => token.transfers, { onDelete: 'CASCADE' })
  tokenClass!: TokenClass;

  @Column()
  fromInvestorId!: string;

  @Column()
  toInvestorId!: string;

  @Column({ type: 'numeric', precision: 36, scale: 18 })
  quantity!: string;

  @Column({ type: 'enum', enum: TransferStatus, default: TransferStatus.REQUESTED })
  status!: TransferStatus;

  @Column({ type: 'text', nullable: true })
  failureReason?: string;

  @Column({ nullable: true })
  txHash?: string;

  @Column({ nullable: true })
  requestedById?: string;

  @Column({ nullable: true })
  reviewerId?: string;

  @Column({ type: 'timestamptz', nullable: true })
  settledAt?: Date;
}
