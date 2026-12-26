import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateOfferingDto, CreateOfferingRuleDto } from './dto/offering.dto';
import { OfferingsService } from './offerings.service';

@ApiTags('offerings')
@ApiBearerAuth()
@Controller('offerings')
export class OfferingsController {
  constructor(private readonly offerings: OfferingsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  create(@Body() dto: CreateOfferingDto) {
    return this.offerings.create(dto);
  }

  @Get()
  list(@Query() query: PaginationQueryDto) {
    return this.offerings.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.offerings.get(id);
  }

  @Post(':id/rules')
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  addRule(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateOfferingRuleDto) {
    return this.offerings.addRule(id, dto);
  }

  @Post(':id/submit-compliance')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.offerings.submitForCompliance(id);
  }

  @Post(':id/open')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  open(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.offerings.open(id, actor.id);
  }

  @Post(':id/pause')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER, UserRole.ISSUER)
  pause(@Param('id', ParseUUIDPipe) id: string) {
    return this.offerings.pause(id);
  }

  @Post(':id/close')
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  close(@Param('id', ParseUUIDPipe) id: string) {
    return this.offerings.close(id);
  }
}
