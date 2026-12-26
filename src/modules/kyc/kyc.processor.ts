import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QueueName } from '../../common/enums';
import { KycService } from './kyc.service';

@Processor(QueueName.KYC)
export class KycProcessor extends WorkerHost {
  private readonly logger = new Logger(KycProcessor.name);

  constructor(private readonly kyc: KycService) {
    super();
  }

  async process(job: Job<{ caseId: string }>): Promise<void> {
    this.logger.log(`Running automated screening for KYC case ${job.data.caseId}`);
    await this.kyc.runAutomatedScreening(job.data.caseId);
  }
}
