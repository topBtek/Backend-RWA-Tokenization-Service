import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceCheck } from '../../database/entities';
import { ComplianceController } from './compliance.controller';
import { ComplianceEngine } from './compliance.engine';
import { ComplianceService } from './compliance.service';

@Module({
  imports: [TypeOrmModule.forFeature([ComplianceCheck])],
  controllers: [ComplianceController],
  providers: [ComplianceEngine, ComplianceService],
  exports: [ComplianceEngine, ComplianceService],
})
export class ComplianceModule {}
