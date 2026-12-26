import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { createHmac, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { QueueName } from '../../common/enums';
import { WebhookDelivery, WebhookEndpoint } from '../../database/entities';
import { CreateWebhookDto } from './dto/webhook.dto';

@Injectable()
export class WebhooksService {
  constructor(
    @InjectRepository(WebhookEndpoint)
    private readonly endpoints: Repository<WebhookEndpoint>,
    @InjectRepository(WebhookDelivery)
    private readonly deliveries: Repository<WebhookDelivery>,
    @InjectQueue(QueueName.WEBHOOKS) private readonly queue: Queue,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateWebhookDto, createdById: string) {
    return this.endpoints.save(
      this.endpoints.create({
        ...dto,
        secret: dto.secret ?? randomBytes(24).toString('hex'),
        createdById,
        active: dto.active ?? true,
      }),
    );
  }

  async list() {
    return this.endpoints.find({ order: { createdAt: 'DESC' } });
  }

  async emit(event: string, payload: Record<string, unknown>) {
    const endpoints = await this.endpoints.find({ where: { active: true } });
    for (const endpoint of endpoints) {
      if (!endpoint.events.includes(event) && !endpoint.events.includes('*')) {
        continue;
      }
      const delivery = await this.deliveries.save(
        this.deliveries.create({
          endpointId: endpoint.id,
          event,
          payload,
          status: 'pending',
        }),
      );
      await this.queue.add(
        'deliver',
        { deliveryId: delivery.id },
        { attempts: this.config.get<number>('webhooks.retryAttempts') ?? 5 },
      );
    }
  }

  async deliver(deliveryId: string) {
    const delivery = await this.deliveries.findOne({
      where: { id: deliveryId },
      relations: ['endpoint'],
    });
    if (!delivery?.endpoint) {
      return;
    }
    const body = JSON.stringify({
      event: delivery.event,
      payload: delivery.payload,
      deliveredAt: new Date().toISOString(),
    });
    const signature = createHmac('sha256', delivery.endpoint.secret).update(body).digest('hex');
    const timeout = this.config.get<number>('webhooks.timeoutMs') ?? 10000;

    delivery.attempts += 1;
    try {
      const response = await fetch(delivery.endpoint.url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-rwa-signature': signature,
        },
        body,
        signal: AbortSignal.timeout(timeout),
      });
      delivery.lastStatusCode = response.status;
      delivery.status = response.ok ? 'delivered' : 'failed';
      if (!response.ok) {
        delivery.lastError = `HTTP ${response.status}`;
      }
    } catch (error) {
      delivery.status = 'failed';
      delivery.lastError = error instanceof Error ? error.message : 'delivery failed';
    }
    await this.deliveries.save(delivery);
  }

  async get(id: string) {
    const endpoint = await this.endpoints.findOne({ where: { id } });
    if (!endpoint) {
      throw new NotFoundException('Webhook endpoint not found');
    }
    return endpoint;
  }
}
