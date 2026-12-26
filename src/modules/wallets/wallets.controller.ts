import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CreateWalletDto } from './dto/wallet.dto';
import { WalletsService } from './wallets.service';

@ApiTags('wallets')
@ApiBearerAuth()
@Controller('wallets')
export class WalletsController {
  constructor(private readonly wallets: WalletsService) {}

  @Post()
  create(@Body() dto: CreateWalletDto) {
    return this.wallets.create(dto);
  }

  @Get()
  list(@Query('investorId', ParseUUIDPipe) investorId: string) {
    return this.wallets.listByInvestor(investorId);
  }

  @Patch(':id/whitelist')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  whitelist(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('whitelisted') whitelisted: boolean,
  ) {
    return this.wallets.setWhitelist(id, whitelisted);
  }
}
