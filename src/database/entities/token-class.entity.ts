import { Column, Entity, Index, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { TokenStandard } from '../../common/enums';
import { Offering } from './offering.entity';
import { TokenHolding } from './token-holding.entity';
import { TransferRequest } from './transfer-request.entity';

@Entity('token_classes')
export class TokenClass extends BaseEntity {
  @Column()
  name!: string;

  @Index({ unique: true })
  @Column()
  symbol!: string;

  @Column({ type: 'int', default: 18 })
  decimals!: number;

  @Column({ type: 'enum', enum: TokenStandard, default: TokenStandard.ERC3643 })
  standard!: TokenStandard;

  @Column()
  offeringId!: string;

  @ManyToOne(() => Offering, (offering) => offering.tokenClasses, {
    onDelete: 'CASCADE',
  })
  offering!: Offering;

  @Column({ type: 'numeric', precision: 36, scale: 18, default: '0' })
  totalSupply!: string;

  @Column({ type: 'numeric', precision: 36, scale: 18 })
  maxSupply!: string;

  @Column({ nullable: true })
  contractAddress?: string;

  @Column({ nullable: true })
  network?: string;

  @Column({ default: false })
  transfersPaused!: boolean;

  @OneToMany(() => TokenHolding, (holding) => holding.tokenClass)
  holdings!: TokenHolding[];

  @OneToMany(() => TransferRequest, (transfer) => transfer.tokenClass)
  transfers!: TransferRequest[];
}
