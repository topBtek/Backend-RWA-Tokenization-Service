import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../../database/entities';
import { RegisterDocumentDto } from './dto/document.dto';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document) private readonly documents: Repository<Document>,
  ) {}

  async register(dto: RegisterDocumentDto, uploadedById: string) {
    return this.documents.save(this.documents.create({ ...dto, uploadedById }));
  }

  async list(ownerType?: string, ownerId?: string) {
    const where =
      ownerType && ownerId ? { ownerType, ownerId } : ownerType ? { ownerType } : {};
    return this.documents.find({ where, order: { createdAt: 'DESC' } });
  }

  async get(id: string) {
    const document = await this.documents.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException('Document not found');
    }
    return document;
  }
}
