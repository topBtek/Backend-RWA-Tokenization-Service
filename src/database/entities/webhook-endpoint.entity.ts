import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { WebhookDelivery } from './webhook-delivery.entity';

@Entity('webhook_endpoints')
export class WebhookEndpoint extends BaseEntity {
  @Column()
  url!: string;

  @Column()
  secret!: string;

  @Column({ type: 'simple-array' })
  events!: string[];

  @Column({ default: true })
  active!: boolean;

  @Column({ nullable: true })
  createdById?: string;

  @OneToMany(() => WebhookDelivery, (delivery) => delivery.endpoint)
  deliveries!: WebhookDelivery[];
}
