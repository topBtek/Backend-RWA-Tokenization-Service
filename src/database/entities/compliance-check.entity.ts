import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { ComplianceDecision } from '../../common/enums';

@Entity('compliance_checks')
export class ComplianceCheck extends BaseEntity {
  @Index()
  @Column()
  subjectType!: string;

  @Index()
  @Column()
  subjectId!: string;

  @Column()
  checkType!: string;

  @Column({ type: 'enum', enum: ComplianceDecision })
  decision!: ComplianceDecision;

  @Column({ type: 'jsonb' })
  details!: Record<string, unknown>;

  @Column({ nullable: true })
  reviewerId?: string;
}
