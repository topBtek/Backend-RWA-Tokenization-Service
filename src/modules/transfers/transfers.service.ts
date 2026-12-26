import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { DomainEvents } from '../../common/constants/events';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { AuditAction, ComplianceDecision, TransferStatus } from '../../common/enums';
import { add, assertPositiveAmount, gt, sub } from '../../common/utils/money';
import {
  Investor,
  TokenClass,
  TokenHolding,
  TransferRequest,
} from '../../database/entities';
import { AuditService } from '../audit/audit.service';
import { ComplianceEngine } from '../compliance/compliance.engine';
import { ComplianceService } from '../compliance/compliance.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CreateTransferDto } from './dto/transfer.dto';

@Injectable()
export class TransfersService {
  constructor(
    @InjectRepository(TransferRequest) private readonly transfers: Repository<TransferRequest>,
    @InjectRepository(TokenClass) private readonly tokens: Repository<TokenClass>,
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
    @InjectRepository(TokenHolding) private readonly holdings: Repository<TokenHolding>,
    private readonly engine: ComplianceEngine,
    private readonly compliance: ComplianceService,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
    private readonly webhooks: WebhooksService,
  ) {}

  async request(dto: CreateTransferDto, actorId: string) {
    if (dto.fromInvestorId === dto.toInvestorId) {
      throw new BadRequestException('Cannot transfer to the same investor');
    }
    const token = await this.tokens.findOne({
      where: { id: dto.tokenClassId },
      relations: ['offering', 'offering.rules'],
    });
    if (!token || !token.offering) {
      throw new NotFoundException('Token class not found');
    }
    const [from, to] = await Promise.all([
      this.investors.findOne({ where: { id: dto.fromInvestorId } }),
      this.investors.findOne({ where: { id: dto.toInvestorId } }),
    ]);
    if (!from || !to) {
      throw new NotFoundException('Investor not found');
    }
    const quantity = assertPositiveAmount(dto.quantity);
    const fromHolding = await this.holdings.findOne({
      where: { tokenClassId: token.id, investorId: from.id },
    });
    if (!fromHolding || gt(quantity, fromHolding.quantity)) {
      throw new BadRequestException('Insufficient token balance');
    }

    const evaluation = this.engine.evaluateTransfer({
      token,
      offering: token.offering,
      from,
      to,
      fromHolding,
      quantity,
    });

    const transfer = await this.transfers.save(
      this.transfers.create({
        tokenClassId: token.id,
        fromInvestorId: from.id,
        toInvestorId: to.id,
        quantity,
        requestedById: actorId,
        status:
          evaluation.decision === ComplianceDecision.PASS
            ? TransferStatus.APPROVED
            : TransferStatus.COMPLIANCE_REVIEW,
        failureReason:
          evaluation.decision === ComplianceDecision.FAIL
            ? evaluation.results
                .filter((r) => r.decision === ComplianceDecision.FAIL)
                .map((r) => r.reason)
                .join('; ')
            : undefined,
      }),
    );

    await this.compliance.persist({
      subjectType: 'transfer',
      subjectId: transfer.id,
      checkType: 'transfer_eligibility',
      evaluation,
    });

    if (evaluation.decision === ComplianceDecision.FAIL) {
      transfer.status = TransferStatus.REJECTED;
      await this.transfers.save(transfer);
    }

    return { transfer, compliance: evaluation };
  }

  async settle(id: string, actorId: string) {
    return this.dataSource.transaction(async (manager) => {
      const transfer = await manager.findOne(TransferRequest, { where: { id } });
      if (!transfer) {
        throw new NotFoundException('Transfer not found');
      }
      if (transfer.status !== TransferStatus.APPROVED) {
        throw new BadRequestException('Transfer must be approved before settlement');
      }
      const fromHolding = await manager.findOne(TokenHolding, {
        where: { tokenClassId: transfer.tokenClassId, investorId: transfer.fromInvestorId },
      });
      if (!fromHolding || gt(transfer.quantity, fromHolding.quantity)) {
        throw new BadRequestException('Insufficient token balance');
      }
      fromHolding.quantity = sub(fromHolding.quantity, transfer.quantity);
      await manager.save(fromHolding);

      let toHolding = await manager.findOne(TokenHolding, {
        where: { tokenClassId: transfer.tokenClassId, investorId: transfer.toInvestorId },
      });
      if (!toHolding) {
        toHolding = manager.create(TokenHolding, {
          tokenClassId: transfer.tokenClassId,
          investorId: transfer.toInvestorId,
          quantity: transfer.quantity,
        });
      } else {
        toHolding.quantity = add(toHolding.quantity, transfer.quantity);
      }
      await manager.save(toHolding);

      transfer.status = TransferStatus.SETTLED;
      transfer.settledAt = new Date();
      transfer.txHash = `offchain:${transfer.id}`;
      await manager.save(transfer);

      await this.audit.record({
        actorId,
        action: AuditAction.TRANSFER,
        resource: 'TransferRequest',
        resourceId: transfer.id,
        metadata: { quantity: transfer.quantity },
      });
      await this.webhooks.emit(DomainEvents.TransferSettled, {
        transferId: transfer.id,
        quantity: transfer.quantity,
      });

      return transfer;
    });
  }

  async reject(id: string, reason: string | undefined, reviewerId: string) {
    const transfer = await this.transfers.findOne({ where: { id } });
    if (!transfer) {
      throw new NotFoundException('Transfer not found');
    }
    transfer.status = TransferStatus.REJECTED;
    transfer.failureReason = reason ?? 'Rejected by compliance';
    transfer.reviewerId = reviewerId;
    return this.transfers.save(transfer);
  }

  async approve(id: string, reviewerId: string) {
    const transfer = await this.transfers.findOne({ where: { id } });
    if (!transfer) {
      throw new NotFoundException('Transfer not found');
    }
    transfer.status = TransferStatus.APPROVED;
    transfer.reviewerId = reviewerId;
    return this.transfers.save(transfer);
  }

  async list(query: PaginationQueryDto) {
    const [data, total] = await this.transfers.findAndCount({
      relations: ['tokenClass'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }
}
