import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateTransferDto, RejectTransferDto } from './dto/transfer.dto';
import { TransfersService } from './transfers.service';

@ApiTags('transfers')
@ApiBearerAuth()
@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @Post()
  request(@Body() dto: CreateTransferDto, @CurrentUser() actor: RequestUser) {
    return this.transfers.request(dto, actor.id);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER, UserRole.ISSUER)
  list(@Query() query: PaginationQueryDto) {
    return this.transfers.list(query);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  approve(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.transfers.approve(id, actor.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectTransferDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.transfers.reject(id, dto.reason, actor.id);
  }

  @Post(':id/settle')
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  settle(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: RequestUser) {
    return this.transfers.settle(id, actor.id);
  }
}
