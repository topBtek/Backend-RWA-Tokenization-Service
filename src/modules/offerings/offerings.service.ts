import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { AssetStatus, OfferingStatus } from '../../common/enums';
import { assertPositiveAmount } from '../../common/utils/money';
import { Asset, Offering, OfferingRule } from '../../database/entities';
import { CreateOfferingDto, CreateOfferingRuleDto } from './dto/offering.dto';

@Injectable()
export class OfferingsService {
  constructor(
    @InjectRepository(Offering) private readonly offerings: Repository<Offering>,
    @InjectRepository(OfferingRule) private readonly rules: Repository<OfferingRule>,
    @InjectRepository(Asset) private readonly assets: Repository<Asset>,
  ) {}

  async create(dto: CreateOfferingDto) {
    const asset = await this.assets.findOne({ where: { id: dto.assetId } });
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    if (asset.status !== AssetStatus.APPROVED && asset.status !== AssetStatus.TOKENIZED) {
      throw new BadRequestException('Asset must be approved before issuance');
    }
    return this.offerings.save(
      this.offerings.create({
        ...dto,
        targetRaise: assertPositiveAmount(dto.targetRaise, 'targetRaise'),
        minTicket: assertPositiveAmount(dto.minTicket, 'minTicket'),
        maxTicket: assertPositiveAmount(dto.maxTicket, 'maxTicket'),
        currency: (dto.currency ?? 'USD').toUpperCase(),
        eligibleCountries: (dto.eligibleCountries ?? []).map((c) => c.toUpperCase()),
        accreditedOnly: dto.accreditedOnly ?? true,
        opensAt: new Date(dto.opensAt),
        closesAt: new Date(dto.closesAt),
        status: OfferingStatus.DRAFT,
      }),
    );
  }

  async list(query: PaginationQueryDto) {
    const [data, total] = await this.offerings.findAndCount({
      relations: ['asset', 'rules'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string) {
    const offering = await this.offerings.findOne({
      where: { id },
      relations: ['asset', 'rules', 'tokenClasses'],
    });
    if (!offering) {
      throw new NotFoundException('Offering not found');
    }
    return offering;
  }

  async addRule(id: string, dto: CreateOfferingRuleDto) {
    await this.get(id);
    return this.rules.save(this.rules.create({ ...dto, offeringId: id }));
  }

  async submitForCompliance(id: string) {
    const offering = await this.get(id);
    offering.status = OfferingStatus.PENDING_COMPLIANCE;
    return this.offerings.save(offering);
  }

  async open(id: string, reviewerId: string) {
    const offering = await this.get(id);
    offering.status = OfferingStatus.OPEN;
    offering.reviewerId = reviewerId;
    return this.offerings.save(offering);
  }

  async pause(id: string) {
    const offering = await this.get(id);
    offering.status = OfferingStatus.PAUSED;
    return this.offerings.save(offering);
  }

  async close(id: string) {
    const offering = await this.get(id);
    offering.status = OfferingStatus.CLOSED;
    return this.offerings.save(offering);
  }
}
