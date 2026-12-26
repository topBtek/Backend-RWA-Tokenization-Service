import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto, paginateMeta } from '../../common/dto/pagination.dto';
import { AuditAction } from '../../common/enums';
import { AuditLog } from '../../database/entities';

interface RecordAuditInput {
  actorId?: string;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog) private readonly logs: Repository<AuditLog>,
  ) {}

  async record(input: RecordAuditInput): Promise<void> {
    await this.logs.save(this.logs.create(input));
  }

  async list(query: PaginationQueryDto, resource?: string) {
    const where = resource ? { resource } : {};
    const [data, total] = await this.logs.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return { data, meta: paginateMeta(total, query.page, query.limit) };
  }
}
