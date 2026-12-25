import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import {TypeOrmModule} from '@nestjs/typeorm'
import { UserEntity } from './entities/user.entity.js';
import { RoleEntity } from './entities/role.entity.js';
import { UserRoleEntity } from './entities/user-role.entity.js';
import { PermissionEntity } from './entities/permission.entity.js';
import { UserPermissionEntity } from './entities/user-permission.entity.js';
import { RolePermissionEntity } from './entities/role-permission.entity.js';
import { PermissionService } from './permission.service.js';
import { TeamModule } from '../team/team.module.js';
import { TeamService } from '../team/team.service.js';

@Module({
  imports:[TeamModule,TypeOrmModule.forFeature([
    UserEntity,
    RoleEntity,
    PermissionEntity,
    UserPermissionEntity,
    UserRoleEntity,
    RolePermissionEntity])],
  controllers: [UserController],
  providers: [UserService,PermissionService],
  exports:[UserService]
})
export class UserModule {}
