import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { ReviewKycDto, SubmitKycDto } from './dto/kyc.dto';
import { KycService } from './kyc.service';

@ApiTags('kyc')
@ApiBearerAuth()
@Controller('kyc')
export class KycController {
  constructor(private readonly kyc: KycService) {}

  @Post('cases')
  submit(@Body() dto: SubmitKycDto) {
    return this.kyc.submit(dto);
  }

  @Get('cases')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER, UserRole.ISSUER)
  list(@Query() query: PaginationQueryDto, @Query('investorId') investorId?: string) {
    return this.kyc.list(query, investorId);
  }

  @Post('cases/:id/review')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewKycDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.kyc.review(id, dto, actor.id);
  }
}
