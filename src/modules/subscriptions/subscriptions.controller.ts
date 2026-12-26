import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateSubscriptionDto, RejectSubscriptionDto } from './dto/subscription.dto';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('subscriptions')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptions: SubscriptionsService) {}

  @Post()
  create(@Body() dto: CreateSubscriptionDto, @CurrentUser() actor: RequestUser) {
    return this.subscriptions.create(dto, actor);
  }

  @Get()
  list(@Query() query: PaginationQueryDto, @CurrentUser() actor: RequestUser) {
    return this.subscriptions.list(query, actor);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.subscriptions.get(id, actor);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  approve(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.subscriptions.approve(id, actor.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectSubscriptionDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.subscriptions.reject(id, dto, actor.id);
  }

  @Post(':id/fund')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  fund(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptions.markFunded(id);
  }

  @Post(':id/allocate')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  allocate(@Param('id', ParseUUIDPipe) id: string) {
    return this.subscriptions.allocate(id);
  }
}
