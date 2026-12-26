import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { WebhookEndpoint } from './webhook-endpoint.entity';

@Entity('webhook_deliveries')
export class WebhookDelivery extends BaseEntity {
  @Index()
  @Column()
  endpointId!: string;

  @ManyToOne(() => WebhookEndpoint, (endpoint) => endpoint.deliveries, {
    onDelete: 'CASCADE',
  })
  endpoint!: WebhookEndpoint;

  @Column()
  event!: string;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @Column({ type: 'int', default: 0 })
  attempts!: number;

  @Column({ nullable: true })
  lastStatusCode?: number;

  @Column({ default: 'pending' })
  status!: 'pending' | 'delivered' | 'failed';

  @Column({ type: 'text', nullable: true })
  lastError?: string;
}
