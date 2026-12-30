import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UploadParseDto } from './dto/upload-parse.dto.js';
import { AuthUser } from '../auth/auth-user.interface.js';
import { FileParserService } from './parser/file-parser.service.js';
import { decodeUploadFilename } from './parser/untils/markdown.until.js'

@Injectable()
export class DocumentService {

    private readonly looger = new Logger(DocumentService.name)
    constructor(private readonly fileParserService:FileParserService){}

    async uploadAndCreateDocument(file:Express.Multer.File,meta:UploadParseDto = {} , user:AuthUser){
        if(!file?.buffer.length){
            throw new BadRequestException('文件不能为空')
        }
        const originalFilenam = decodeUploadFilename(file.originalname)
        console.log(originalFilenam,'------');
        
    }
}
