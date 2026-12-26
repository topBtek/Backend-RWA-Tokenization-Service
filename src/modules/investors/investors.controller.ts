import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateInvestorDto, UpdateInvestorDto } from './dto/investor.dto';
import { InvestorsService } from './investors.service';

@ApiTags('investors')
@ApiBearerAuth()
@Controller('investors')
export class InvestorsController {
  constructor(private readonly investors: InvestorsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  create(@Body() dto: CreateInvestorDto) {
    return this.investors.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  list(@Query() query: PaginationQueryDto) {
    return this.investors.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.investors.get(id, actor);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateInvestorDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.investors.update(id, dto, actor);
  }
}
