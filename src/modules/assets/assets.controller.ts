import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateAssetDto, RecordValuationDto, UpdateAssetDto } from './dto/asset.dto';
import { AssetsService } from './assets.service';

@ApiTags('assets')
@ApiBearerAuth()
@Controller('assets')
export class AssetsController {
  constructor(private readonly assets: AssetsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  create(@Body() dto: CreateAssetDto, @CurrentUser() actor: RequestUser) {
    return this.assets.create(dto, actor.id);
  }

  @Get()
  list(@Query() query: PaginationQueryDto) {
    return this.assets.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.assets.get(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAssetDto) {
    return this.assets.update(id, dto);
  }

  @Post(':id/submit-review')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.assets.submitForReview(id);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  approve(@Param('id', ParseUUIDPipe) id: string) {
    return this.assets.approve(id);
  }

  @Post(':id/valuations')
  @Roles(UserRole.ADMIN, UserRole.ISSUER)
  valuation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RecordValuationDto,
    @CurrentUser() actor: RequestUser,
  ) {
    return this.assets.recordValuation(id, dto, actor.id);
  }
}
