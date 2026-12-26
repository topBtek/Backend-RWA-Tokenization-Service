import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { Investor } from './investor.entity';
import { TokenClass } from './token-class.entity';

@Entity('token_holdings')
@Index(['tokenClassId', 'investorId'], { unique: true })
export class TokenHolding extends BaseEntity {
  @Column()
  tokenClassId!: string;

  @ManyToOne(() => TokenClass, (token) => token.holdings, { onDelete: 'CASCADE' })
  tokenClass!: TokenClass;

  @Column()
  investorId!: string;

  @ManyToOne(() => Investor, (investor) => investor.holdings, { onDelete: 'CASCADE' })
  investor!: Investor;

  @Column({ type: 'numeric', precision: 36, scale: 18, default: '0' })
  quantity!: string;

  @Column({ type: 'timestamptz', nullable: true })
  lockupUntil?: Date;
}
