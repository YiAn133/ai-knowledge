import { Module } from '@nestjs/common';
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
          TeamMemberEntity
        ],
      })
    }),
    AuthModule,
    UserModule,
    TeamModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
