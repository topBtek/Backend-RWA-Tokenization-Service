import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { RestrictionType } from '../../common/enums';
import { Offering } from './offering.entity';

@Entity('offering_rules')
export class OfferingRule extends BaseEntity {
  @Index()
  @Column()
  offeringId!: string;

  @ManyToOne(() => Offering, (offering) => offering.rules, { onDelete: 'CASCADE' })
  offering!: Offering;

  @Column({ type: 'enum', enum: RestrictionType })
  type!: RestrictionType;

  @Column({ type: 'jsonb' })
  parameters!: Record<string, unknown>;

  @Column({ default: true })
  enabled!: boolean;
}
