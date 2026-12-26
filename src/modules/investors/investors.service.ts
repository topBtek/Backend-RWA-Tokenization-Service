import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { Investor } from '../../database/entities';
import { CreateInvestorDto, UpdateInvestorDto } from './dto/investor.dto';

@Injectable()
export class InvestorsService {
  constructor(
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
  ) {}

  async create(dto: CreateInvestorDto) {
    return this.investors.save(
      this.investors.create({
        ...dto,
        country: dto.country.toUpperCase(),
      }),
    );
  }

  async list(query: PaginationQueryDto) {
    const [data, total] = await this.investors.findAndCount({
      relations: ['user', 'wallets'],
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string, actor: RequestUser) {
    const investor = await this.investors.findOne({
      where: { id },
      relations: ['user', 'wallets', 'holdings'],
    });
    if (!investor) {
      throw new NotFoundException('Investor not found');
    }
    this.assertCanView(actor, investor.id);
    return investor;
  }

  async update(id: string, dto: UpdateInvestorDto, actor: RequestUser) {
    const investor = await this.get(id, actor);
    if (actor.role === UserRole.INVESTOR && dto.accreditationStatus) {
      throw new ForbiddenException('Investors cannot self-attest accreditation here');
    }
    Object.assign(investor, dto, {
      country: dto.country ? dto.country.toUpperCase() : investor.country,
    });
    return this.investors.save(investor);
  }

  async getByUserId(userId: string) {
    return this.investors.findOne({ where: { userId } });
  }

  private assertCanView(actor: RequestUser, investorId: string) {
    if (actor.role === UserRole.INVESTOR && actor.investorId !== investorId) {
      throw new ForbiddenException();
    }
  }
}
