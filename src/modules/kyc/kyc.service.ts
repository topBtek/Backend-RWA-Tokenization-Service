import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';
import { DomainEvents } from '../../common/constants/events';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { KycStatus, QueueName } from '../../common/enums';
import { Investor, KycCase } from '../../database/entities';
import { WebhooksService } from '../webhooks/webhooks.service';
import { ReviewKycDto, SubmitKycDto } from './dto/kyc.dto';

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(KycCase) private readonly cases: Repository<KycCase>,
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
    @InjectQueue(QueueName.KYC) private readonly queue: Queue,
    private readonly webhooks: WebhooksService,
  ) {}

  async submit(dto: SubmitKycDto) {
    const investor = await this.investors.findOne({ where: { id: dto.investorId } });
    if (!investor) {
      throw new NotFoundException('Investor not found');
    }

    const kycCase = await this.cases.save(
      this.cases.create({
        investorId: investor.id,
        status: KycStatus.PENDING,
        notes: dto.notes,
        submittedAt: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      }),
    );

    investor.kycStatus = KycStatus.PENDING;
    await this.investors.save(investor);
    await this.queue.add('screen', { caseId: kycCase.id }, { attempts: 3 });
    await this.webhooks.emit(DomainEvents.KycSubmitted, {
      caseId: kycCase.id,
      investorId: investor.id,
    });
    return kycCase;
  }

  async runAutomatedScreening(caseId: string) {
    const kycCase = await this.cases.findOne({ where: { id: caseId } });
    if (!kycCase) {
      return;
    }
    kycCase.status = KycStatus.IN_REVIEW;
    kycCase.screeningResult = {
      provider: 'internal',
      watchlist: 'clear',
      score: 0.12,
      screenedAt: new Date().toISOString(),
    };
    await this.cases.save(kycCase);

    const investor = await this.investors.findOne({ where: { id: kycCase.investorId } });
    if (investor) {
      investor.kycStatus = KycStatus.IN_REVIEW;
      await this.investors.save(investor);
    }
  }

  async review(id: string, dto: ReviewKycDto, reviewerId: string) {
    const kycCase = await this.cases.findOne({ where: { id } });
    if (!kycCase) {
      throw new NotFoundException('KYC case not found');
    }
    kycCase.status = dto.approved ? KycStatus.APPROVED : KycStatus.REJECTED;
    kycCase.notes = dto.notes ?? kycCase.notes;
    kycCase.reviewerId = reviewerId;
    kycCase.reviewedAt = new Date();
    await this.cases.save(kycCase);

    const investor = await this.investors.findOne({ where: { id: kycCase.investorId } });
    if (investor) {
      investor.kycStatus = kycCase.status;
      if (dto.sanctionsHit !== undefined) {
        investor.sanctionsHit = dto.sanctionsHit;
      }
      if (dto.pepFlag !== undefined) {
        investor.pepFlag = dto.pepFlag;
      }
      await this.investors.save(investor);
    }
    await this.webhooks.emit(
      dto.approved ? DomainEvents.KycApproved : DomainEvents.KycRejected,
      { caseId: kycCase.id, investorId: kycCase.investorId },
    );
    return kycCase;
  }

  async list(query: PaginationQueryDto, investorId?: string) {
    const where = investorId ? { investorId } : {};
    const [data, total] = await this.cases.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }
}
