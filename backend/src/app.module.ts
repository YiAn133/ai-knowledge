import { Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import {TypeOrmModule} from '@nestjs/typeorm' 
import {ConfigModule,ConfigService} from '@nestjs/config'
import {UserEntity} from './user/entities/user.entity.js'
import { UserModule } from './user/user.module.js';
import { RoleEntity } from './user/entities/role.entity.js';
import { UserRoleEntity } from './user/entities/user-role.entity.js';
import { PermissionEntity } from './user/entities/permission.entity.js';
import { UserPermissionEntity } from './user/entities/user-permission.entity.js';
import { RolePermissionEntity } from './user/entities/role-permission.entity.js';
import { TeamModule } from './team/team.module.js';
import { TeamEntity } from './team/entities/team.entity.js';
import { TeamMemberEntity } from './team/entities/team-member.entity.js';
import {RedisModule} from './redis/redis.module.js'
// 邮件服务
import { MailerModule } from '@nestjs-modules/mailer' 
import { APP_PIPE } from '@nestjs/core';
import { StorageModule } from './storage/storage.module.js';
import { DocumentModule } from './document/document.module.js';
import { DocumentEntity } from './document/entities/document.entity.js';


@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true}),
    TypeOrmModule.forRootAsync({
      inject:[ConfigService],
      useFactory:(config:ConfigService) => ({
         type: 'postgres' as const, // 断言 只能是 postgres
        host: config.get('POSTGRES_HOST', 'localhost'),
        port: config.get<number>('POSTGRES_PORT', 5432),
        username: config.get<string>('POSTGRES_USER', 'user'),
        password: config.get<string>('POSTGRES_PASSWORD', '123456'),
        database: config.get<string>('POSTGRES_DB', 'knowledge_hub'),
        entities: [ 
          UserEntity,
          RoleEntity,
          UserRoleEntity,
          PermissionEntity,
          UserPermissionEntity,
          RolePermissionEntity,
          TeamEntity,
          TeamMemberEntity,
          DocumentEntity
        ],
      })
    }),
    MailerModule.forRootAsync({
      inject:[ConfigService],
      useFactory:(configService:ConfigService) => ({
        transport:{
          host:configService.get<string>('MAIL_HOST'),
          port:Number(configService.get<string>('MAIL_PORT')),
          secure:configService.get<string>('MAIL_SECURE') === 'true',
          auth:{
            user:configService.get<string>('MAIL_USER'),
            pass:configService.get<string>('MAIL_PASS')
          }
        },
        defaults:{
          from:configService.get<string>('MAIL_FROM')
        }
      })
    }),
    AuthModule,
    UserModule,
    TeamModule,
    RedisModule,
    StorageModule,
    DocumentModule
  ],
  controllers: [AppController],
  providers: [AppService,{
    provide:APP_PIPE,
    useValue:new ValidationPipe({
      whitelist:true,
      transform:true
    })
    
  }],
})
export class AppModule {}
