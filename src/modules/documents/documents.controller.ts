import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { RegisterDocumentDto } from './dto/document.dto';
import { DocumentsService } from './documents.service';

@ApiTags('documents')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
  register(@Body() dto: RegisterDocumentDto, @CurrentUser() actor: RequestUser) {
    return this.documents.register(dto, actor.id);
  }

  @Get()
  list(@Query('ownerType') ownerType?: string, @Query('ownerId') ownerId?: string) {
    return this.documents.list(ownerType, ownerId);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.documents.get(id);
  }
}
