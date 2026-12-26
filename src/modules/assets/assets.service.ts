import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { AssetStatus } from '../../common/enums';
import { assertPositiveAmount } from '../../common/utils/money';
import { Asset, AssetValuation } from '../../database/entities';
import { CreateAssetDto, RecordValuationDto, UpdateAssetDto } from './dto/asset.dto';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset) private readonly assets: Repository<Asset>,
    @InjectRepository(AssetValuation) private readonly valuations: Repository<AssetValuation>,
  ) {}

  async create(dto: CreateAssetDto, issuerId: string) {
    const existing = await this.assets.findOne({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException('Asset code already exists');
    }
    return this.assets.save(
      this.assets.create({
        ...dto,
        jurisdiction: dto.jurisdiction.toUpperCase(),
        issuerId,
        status: AssetStatus.DRAFT,
      }),
    );
  }

  async list(query: PaginationQueryDto) {
    const [data, total] = await this.assets.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string) {
    const asset = await this.assets.findOne({
      where: { id },
      relations: ['valuations', 'offerings'],
    });
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    return asset;
  }

  async update(id: string, dto: UpdateAssetDto) {
    const asset = await this.get(id);
    Object.assign(asset, dto);
    return this.assets.save(asset);
  }

  async submitForReview(id: string) {
    const asset = await this.get(id);
    asset.status = AssetStatus.UNDER_REVIEW;
    return this.assets.save(asset);
  }

  async approve(id: string) {
    const asset = await this.get(id);
    asset.status = AssetStatus.APPROVED;
    return this.assets.save(asset);
  }

  async recordValuation(id: string, dto: RecordValuationDto, actorId: string) {
    const asset = await this.get(id);
    const nav = assertPositiveAmount(dto.nav, 'nav');
    const valuation = await this.valuations.save(
      this.valuations.create({
        assetId: asset.id,
        nav,
        currency: (dto.currency ?? 'USD').toUpperCase(),
        asOfDate: dto.asOfDate,
        source: dto.source,
        createdById: actorId,
      }),
    );
    asset.nav = nav;
    asset.navCurrency = valuation.currency;
    await this.assets.save(asset);
    return valuation;
  }
}
