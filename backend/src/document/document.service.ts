import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { UploadParseDto } from './dto/upload-parse.dto.js';
import { AuthUser } from '../auth/auth-user.interface.js';
import { FileParserService } from './parser/file-parser.service.js';
import { decodeUploadFilename } from './parser/untils/markdown.until.js'
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm';
import { DocumentEntity } from './entities/document.entity.js';
import { EntityManager } from 'typeorm';


// 这个业务是文件上传。由于我们需要把上传的文件放到rustfs上。我们这里是通过s3协议客服端连接
// 需要的参数有服务地址，region，creadentials
@Injectable()
export class DocumentService {

    private readonly looger = new Logger(DocumentService.name)
    constructor(
         @InjectEntityManager()
        private readonly em:EntityManager,
        private readonly fileParserService:FileParserService
    ){}

    async uploadAndCreateDocument(file:Express.Multer.File,meta:UploadParseDto = {} , user:AuthUser){
        if(!file?.buffer.length){
            throw new BadRequestException('文件不能为空')
        }
        const originalFilenam = decodeUploadFilename(file.originalname)
        console.log(originalFilenam,'------');
        
    }
}
