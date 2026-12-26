import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { Asset } from './asset.entity';

@Entity('asset_valuations')
export class AssetValuation extends BaseEntity {
  @Index()
  @Column()
  assetId!: string;

  @ManyToOne(() => Asset, (asset) => asset.valuations, { onDelete: 'CASCADE' })
  asset!: Asset;

  @Column({ type: 'numeric', precision: 28, scale: 8 })
  nav!: string;

  @Column({ length: 3, default: 'USD' })
  currency!: string;

  @Column({ type: 'date' })
  asOfDate!: string;

  @Column({ nullable: true })
  source?: string;

  @Column({ nullable: true })
  createdById?: string;
}
