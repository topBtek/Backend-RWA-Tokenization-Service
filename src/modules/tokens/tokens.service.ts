import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { DomainEvents } from '../../common/constants/events';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { AuditAction, SubscriptionStatus } from '../../common/enums';
import { add, assertPositiveAmount, gt } from '../../common/utils/money';
import {
  Offering,
  Subscription,
  TokenClass,
  TokenHolding,
} from '../../database/entities';
import { AuditService } from '../audit/audit.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CreateTokenClassDto, MintDto } from './dto/token.dto';

@Injectable()
export class TokensService {
  constructor(
    @InjectRepository(TokenClass) private readonly tokens: Repository<TokenClass>,
    @InjectRepository(TokenHolding) private readonly holdings: Repository<TokenHolding>,
    @InjectRepository(Offering) private readonly offerings: Repository<Offering>,
    @InjectRepository(Subscription) private readonly subscriptions: Repository<Subscription>,
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
    private readonly webhooks: WebhooksService,
  ) {}

  async create(dto: CreateTokenClassDto) {
    const offering = await this.offerings.findOne({ where: { id: dto.offeringId } });
    if (!offering) {
      throw new NotFoundException('Offering not found');
    }
    return this.tokens.save(
      this.tokens.create({
        ...dto,
        symbol: dto.symbol.toUpperCase(),
        maxSupply: assertPositiveAmount(dto.maxSupply, 'maxSupply'),
        decimals: dto.decimals ?? 18,
      }),
    );
  }

  async list(query: PaginationQueryDto) {
    const [data, total] = await this.tokens.findAndCount({
      relations: ['offering'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string) {
    const token = await this.tokens.findOne({
      where: { id },
      relations: ['offering', 'holdings'],
    });
    if (!token) {
      throw new NotFoundException('Token class not found');
    }
    return token;
  }

  async mint(tokenClassId: string, dto: MintDto, actorId: string) {
    return this.dataSource.transaction(async (manager) => {
      const token = await manager.findOne(TokenClass, {
        where: { id: tokenClassId },
        relations: ['offering'],
      });
      if (!token) {
        throw new NotFoundException('Token class not found');
      }
      const subscription = await manager.findOne(Subscription, {
        where: { id: dto.subscriptionId },
      });
      if (!subscription || subscription.investorId !== dto.investorId) {
        throw new NotFoundException('Matching subscription not found');
      }
      if (subscription.status !== SubscriptionStatus.ALLOCATED) {
        throw new BadRequestException('Subscription must be allocated before mint');
      }

      const quantity = assertPositiveAmount(dto.quantity ?? subscription.tokenQuantity);
      const nextSupply = add(token.totalSupply, quantity);
      if (gt(nextSupply, token.maxSupply)) {
        throw new BadRequestException('Mint would exceed max supply');
      }

      token.totalSupply = nextSupply;
      await manager.save(token);

      let holding = await manager.findOne(TokenHolding, {
        where: { tokenClassId: token.id, investorId: dto.investorId },
      });
      const lockupUntil = new Date(
        Date.now() + (token.offering?.lockupDays ?? 0) * 24 * 60 * 60 * 1000,
      );
      if (!holding) {
        holding = manager.create(TokenHolding, {
          tokenClassId: token.id,
          investorId: dto.investorId,
          quantity,
          lockupUntil,
        });
      } else {
        holding.quantity = add(holding.quantity, quantity);
      }
      await manager.save(holding);

      subscription.status = SubscriptionStatus.SETTLED;
      subscription.settledAt = new Date();
      await manager.save(subscription);

      await this.audit.record({
        actorId,
        action: AuditAction.MINT,
        resource: 'TokenClass',
        resourceId: token.id,
        metadata: { investorId: dto.investorId, quantity },
      });
      await this.webhooks.emit(DomainEvents.TokenMinted, {
        tokenClassId: token.id,
        investorId: dto.investorId,
        quantity,
      });

      return { token, holding, subscription };
    });
  }

  async capTable(tokenClassId: string) {
    return this.holdings.find({
      where: { tokenClassId },
      relations: ['investor'],
      order: { quantity: 'DESC' },
    });
  }

  async pauseTransfers(id: string, paused: boolean) {
    const token = await this.get(id);
    token.transfersPaused = paused;
    return this.tokens.save(token);
  }
}
