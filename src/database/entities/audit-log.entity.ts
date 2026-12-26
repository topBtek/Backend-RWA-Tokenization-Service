import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { AuditAction } from '../../common/enums';

@Entity('audit_logs')
export class AuditLog extends BaseEntity {
  @Index()
  @Column({ nullable: true })
  actorId?: string;

  @Column({ type: 'enum', enum: AuditAction })
  action!: AuditAction;

  @Index()
  @Column()
  resource!: string;

  @Column({ nullable: true })
  resourceId?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Column({ nullable: true })
  ipAddress?: string;

  @Column({ nullable: true })
  userAgent?: string;
}
