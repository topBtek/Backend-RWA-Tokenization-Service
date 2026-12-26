import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateTokenClassDto, MintDto } from './dto/token.dto';
import { TokensService } from './tokens.service';

@ApiTags('tokens')
@ApiBearerAuth()
@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  create(@Body() dto: CreateTokenClassDto) {
    return this.tokens.create(dto);
  }

  @Get()
  list(@Query() query: PaginationQueryDto) {
    return this.tokens.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.tokens.get(id);
  }

  @Get(':id/cap-table')
  @Roles(UserRole.ADMIN, UserRole.ISSUER, UserRole.COMPLIANCE_OFFICER)
  capTable(@Param('id', ParseUUIDPipe) id: string) {
    return this.tokens.capTable(id);
  }

  @Post(':id/mint')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  mint(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MintDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.tokens.mint(id, dto, actor.id);
  }

  @Post(':id/pause')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  pause(@Param('id', ParseUUIDPipe) id: string) {
    return this.tokens.pauseTransfers(id, true);
  }

  @Post(':id/unpause')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  unpause(@Param('id', ParseUUIDPipe) id: string) {
    return this.tokens.pauseTransfers(id, false);
  }
}
