import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { DocumentType } from '../../common/enums';

@Entity('documents')
export class Document extends BaseEntity {
  @Column({ type: 'enum', enum: DocumentType })
  type!: DocumentType;

  @Column()
  fileName!: string;

  @Column()
  mimeType!: string;

  @Column()
  storageKey!: string;

  @Index()
  @Column()
  ownerType!: string;

  @Index()
  @Column()
  ownerId!: string;

  @Column({ nullable: true })
  uploadedById?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;
}
