import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueName } from '../../common/enums';
import { Investor, KycCase } from '../../database/entities';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { KycController } from './kyc.controller';
import { KycProcessor } from './kyc.processor';
import { KycService } from './kyc.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([KycCase, Investor]),
    BullModule.registerQueue({ name: QueueName.KYC }),
    WebhooksModule,
  ],
  controllers: [KycController],
  providers: [KycService, KycProcessor],
  exports: [KycService],
})
export class KycModule {}
