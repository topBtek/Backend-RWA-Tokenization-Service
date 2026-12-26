import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { ComplianceDecision } from '../../common/enums';
import { ComplianceCheck } from '../../database/entities';
import { Evaluation } from './compliance.engine';

@Injectable()
export class ComplianceService {
  constructor(
    @InjectRepository(ComplianceCheck)
    private readonly checks: Repository<ComplianceCheck>,
  ) {}

  async persist(input: {
    subjectType: string;
    subjectId: string;
    checkType: string;
    evaluation: Evaluation;
    reviewerId?: string;
  }) {
    return this.checks.save(
      this.checks.create({
        subjectType: input.subjectType,
        subjectId: input.subjectId,
        checkType: input.checkType,
        decision: input.evaluation.decision,
        details: { results: input.evaluation.results },
        reviewerId: input.reviewerId,
      }),
    );
  }

  async list(query: PaginationQueryDto, subjectId?: string) {
    const where = subjectId ? { subjectId } : {};
    const [data, total] = await this.checks.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }

  async get(id: string) {
    const check = await this.checks.findOne({ where: { id } });
    if (!check) {
      throw new NotFoundException('Compliance check not found');
    }
    return check;
  }

  isPass(decision: ComplianceDecision) {
    return decision === ComplianceDecision.PASS;
  }
}
