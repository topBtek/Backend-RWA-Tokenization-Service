import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Offering, Subscription, TokenClass, TokenHolding } from '../../database/entities';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { TokensController } from './tokens.controller';
import { TokensService } from './tokens.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TokenClass, TokenHolding, Offering, Subscription]),
    WebhooksModule,
  ],
  controllers: [TokensController],
  providers: [TokensService],
  exports: [TokensService],
})
export class TokensModule {}
