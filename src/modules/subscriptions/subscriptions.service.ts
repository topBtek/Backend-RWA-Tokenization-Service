import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import {
  AssetStatus,
  ComplianceDecision,
  SubscriptionStatus,
  UserRole,
} from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { add, assertPositiveAmount } from '../../common/utils/money';
import { Investor, Offering, Subscription } from '../../database/entities';
import { ComplianceEngine } from '../compliance/compliance.engine';
import { ComplianceService } from '../compliance/compliance.service';
import { CreateSubscriptionDto, RejectSubscriptionDto } from './dto/subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly subscriptions: Repository<Subscription>,
    @InjectRepository(Offering) private readonly offerings: Repository<Offering>,
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
    private readonly engine: ComplianceEngine,
    private readonly compliance: ComplianceService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateSubscriptionDto, actor: RequestUser) {
    const investorId = actor.role === UserRole.INVESTOR ? actor.investorId : dto.investorId;
    if (!investorId) {
      throw new BadRequestException('investorId is required');
    }
    const investor = await this.investors.findOne({ where: { id: investorId } });
    if (!investor) {
      throw new NotFoundException('Investor not found');
    }
    const offering = await this.offerings.findOne({
      where: { id: dto.offeringId },
      relations: ['rules'],
    });
    if (!offering) {
      throw new NotFoundException('Offering not found');
    }

    const amount = assertPositiveAmount(dto.amount);
    const evaluation = this.engine.evaluateSubscription(investor, offering, amount);
    const subscription = await this.subscriptions.save(
      this.subscriptions.create({
        offeringId: offering.id,
        investorId: investor.id,
        amount,
        status:
          evaluation.decision === ComplianceDecision.PASS
            ? SubscriptionStatus.SUBMITTED
            : evaluation.decision === ComplianceDecision.FAIL
              ? SubscriptionStatus.COMPLIANCE_HOLD
              : SubscriptionStatus.COMPLIANCE_HOLD,
      }),
    );

    await this.compliance.persist({
      subjectType: 'subscription',
      subjectId: subscription.id,
      checkType: 'subscription_eligibility',
      evaluation,
    });

    if (evaluation.decision === ComplianceDecision.FAIL) {
      subscription.status = SubscriptionStatus.COMPLIANCE_HOLD;
      subscription.rejectionReason = evaluation.results
        .filter((r) => r.decision === ComplianceDecision.FAIL)
        .map((r) => r.reason)
        .join('; ');
      await this.subscriptions.save(subscription);
    }
    return { subscription, compliance: evaluation };
  }

  async list(query: PaginationQueryDto, actor: RequestUser) {
    const where = actor.role === UserRole.INVESTOR ? { investorId: actor.investorId } : {};
    const [data, total] = await this.subscriptions.findAndCount({
      where,
      relations: ['offering', 'investor'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string, actor: RequestUser) {
    const subscription = await this.subscriptions.findOne({
      where: { id },
      relations: ['offering', 'investor'],
    });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    if (actor.role === UserRole.INVESTOR && actor.investorId !== subscription.investorId) {
      throw new ForbiddenException();
    }
    return subscription;
  }

  async approve(id: string, reviewerId: string) {
    const subscription = await this.subscriptions.findOne({ where: { id } });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    subscription.status = SubscriptionStatus.APPROVED;
    subscription.reviewerId = reviewerId;
    return this.subscriptions.save(subscription);
  }

  async reject(id: string, dto: RejectSubscriptionDto, reviewerId: string) {
    const subscription = await this.subscriptions.findOne({ where: { id } });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    subscription.status = SubscriptionStatus.REJECTED;
    subscription.rejectionReason = dto.reason;
    subscription.reviewerId = reviewerId;
    return this.subscriptions.save(subscription);
  }

  async markFunded(id: string) {
    const subscription = await this.subscriptions.findOne({ where: { id } });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    if (subscription.status !== SubscriptionStatus.APPROVED) {
      throw new BadRequestException('Subscription must be approved before funding');
    }
    subscription.status = SubscriptionStatus.FUNDED;
    subscription.fundedAt = new Date();
    return this.subscriptions.save(subscription);
  }

  async allocate(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const subscription = await manager.findOne(Subscription, { where: { id } });
      if (!subscription) {
        throw new NotFoundException('Subscription not found');
      }
      if (subscription.status !== SubscriptionStatus.FUNDED) {
        throw new BadRequestException('Subscription must be funded before allocation');
      }
      const offering = await manager.findOne(Offering, {
        where: { id: subscription.offeringId },
        relations: ['asset'],
      });
      if (!offering) {
        throw new NotFoundException('Offering not found');
      }
      subscription.allocatedAmount = subscription.amount;
      subscription.tokenQuantity = subscription.amount;
      subscription.status = SubscriptionStatus.ALLOCATED;
      offering.amountRaised = add(offering.amountRaised, subscription.amount);
      offering.investorCount += 1;
      if (offering.asset) {
        offering.asset.status = AssetStatus.TOKENIZED;
        await manager.save(offering.asset);
      }
      await manager.save(offering);
      return manager.save(subscription);
    });
  }
}
