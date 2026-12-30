import { Controller, Post,UploadedFile,UseInterceptors,Body, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service.js';
import { RequirePermission } from '../auth/decorators/require-permission.decorator.js';
import {PermissionCode} from '../common/constants/permissions.js'
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth-user.interface.js';
import {UploadParseDto} from './dto/upload-parse.dto.js'

@Controller('document')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('upload/parse')
  @RequirePermission(PermissionCode.documentCreate)
  @UseInterceptors(
    FileInterceptor('file',{
        limits:{
          fileSize:200 * 1024 * 1024,

        }
    })
  )
  uploadAndParse(
    @UploadedFile() file:Express.Multer.File,
    @Body() meto:UploadParseDto,
    @CurrentUser() user:AuthUser,
  ){
    if(!file){
      throw new BadRequestException('上传文件失败')
    }
    return this.documentService.uploadAndCreateDocument(file, meto, user)


  }
}
