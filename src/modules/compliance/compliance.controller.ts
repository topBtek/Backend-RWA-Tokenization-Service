import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { ComplianceService } from './compliance.service';

@ApiTags('compliance')
@ApiBearerAuth()
@Controller('compliance/checks')
@Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER, UserRole.ISSUER)
export class ComplianceController {
  constructor(private readonly compliance: ComplianceService) {}

  @Get()
  list(@Query() query: PaginationQueryDto, @Query('subjectId') subjectId?: string) {
    return this.compliance.list(query, subjectId);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.compliance.get(id);
  }
}
