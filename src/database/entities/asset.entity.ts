import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { AssetStatus, AssetType } from '../../common/enums';
import { AssetValuation } from './asset-valuation.entity';
import { Offering } from './offering.entity';

@Entity('assets')
export class Asset extends BaseEntity {
  @Column()
  name!: string;

  @Index({ unique: true })
  @Column()
  code!: string;

  @Column({ type: 'enum', enum: AssetType })
  type!: AssetType;

  @Column({ type: 'enum', enum: AssetStatus, default: AssetStatus.DRAFT })
  status!: AssetStatus;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 2 })
  jurisdiction!: string;

  @Column({ nullable: true })
  custodian?: string;

  @Column({ nullable: true })
  legalEntity?: string;

  @Column()
  issuerId!: string;

  @Column({ type: 'numeric', precision: 28, scale: 8, default: '0' })
  nav!: string;

  @Column({ length: 3, default: 'USD' })
  navCurrency!: string;

  @Column({ type: 'jsonb', nullable: true })
  attributes?: Record<string, unknown>;

  @OneToMany(() => AssetValuation, (valuation) => valuation.asset)
  valuations!: AssetValuation[];

  @OneToMany(() => Offering, (offering) => offering.asset)
  offerings!: Offering[];
}
