import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QueueName } from '../../common/enums';
import { WebhooksService } from './webhooks.service';

@Processor(QueueName.WEBHOOKS)
export class WebhooksProcessor extends WorkerHost {
  private readonly logger = new Logger(WebhooksProcessor.name);

  constructor(private readonly webhooks: WebhooksService) {
    super();
  }

  async process(job: Job<{ deliveryId: string }>): Promise<void> {
    this.logger.log(`Delivering webhook ${job.data.deliveryId}`);
    await this.webhooks.deliver(job.data.deliveryId);
  }
}
