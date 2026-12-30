import { Module } from '@nestjs/common';
import { DocumentService } from './document.service.js';
import { DocumentController } from './document.controller.js';
import { FileParserService } from './parser/file-parser.service.js';

@Module({
  controllers: [DocumentController],
  providers: [DocumentService,FileParserService],
})
export class DocumentModule {}
