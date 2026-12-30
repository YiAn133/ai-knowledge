import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import {UserEntity} from './entities/user.entity.js'
import {In, Repository} from 'typeorm'
import { InjectRepository } from '@nestjs/typeorm';
import {compare,hash} from 'bcryptjs'
import { RoleEntity } from './entities/role.entity.js';
import { UserRoleEntity } from './entities/user-role.entity.js';

import {PermissionService} from './permission.service.js'
import { AuthUser } from '../auth/auth-user.interface.js'
import { TeamService } from '../team/team.service.js';
import {nextSnowFlakeId} from '../common/snowflake-id.js'
import { NotFoundError } from 'rxjs';
import { RoleCode } from '../common/constants/roles.js';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly UserRepo:Repository<UserEntity>,
        @InjectRepository(RoleEntity)
        private readonly roleRepo:Repository<RoleEntity>,
        @InjectRepository(UserRoleEntity)
        private readonly userRoleRepo:Repository<UserRoleEntity>,
        private readonly permissionService:PermissionService,
        private readonly teamService:TeamService
    ){}


   async validateCredentials(username:string,password:string){
    const user = await this.UserRepo.findOne({where:{username:username}})
    if(!user){
        throw new UnauthorizedException("用户不存在")
    }
    const ok = await compare(password , user.password)
    if(!ok){
        throw new UnauthorizedException("账户或密码错误")
    }

    // 获取用户角色
    const roles = await this.getRoleCodes(user.id)

    console.log(roles,"????");

    // 根据用户id/用户角色获得权限
    const permissions = await this.permissionService.getUserPermissionCodes(user.id)

    console.log(permissions);

    return this.toAuthUser(user,roles,permissions)
   }


   async toAuthUser(user:UserEntity,roles:string[],permissions:string[]):Promise<AuthUser>{
    const teamIds = await this.teamService.listAccessibleTeamIds(user.id);
    console.log(teamIds);
       return {
           userId: user.id,
           username: user.username,
           realName: user.realName,
           email: user.email,
           avatar: user.avatar,
           roles,
           permissions,
           teamIds
       }

   }


   async touchLastLogin(userId:string):Promise<void>{
        await this.UserRepo.update(userId,{
            lastLoginAt:new Date()
        })
   }



   async findByUsername(username:string):Promise<UserEntity | null>{
        return this.UserRepo.findOne({where:{username}})
   } 

//    获得用户角色编码
// 可以详细观察
   async  getRoleCodes(userId:string):Promise<string[]> {
        const rows = await this.userRoleRepo.createQueryBuilder('ur')
        .innerJoin(RoleEntity,'r','r.id = ur.role_id')
        .where('ur.user_id = :userId',{userId}).andWhere('r.status = 1').select('r.role_code','roleCode')
        .getRawMany<{roleCode:string}>()

        return rows.map((r) => r.roleCode)

   }

   async buildAuthUser(userId:string):Promise<AuthUser>{
        const user = await this.findByIdOrThrow(userId);
        if(user.status !== 1){
            throw new UnauthorizedException("账号已禁用")
        }
        const roles = await this.getRoleCodes(userId);
        const permission = await this.permissionService.getUserPermissionCodes(userId);

        return this.toAuthUser(user , roles , permission);
   }

   async findByIdOrThrow(userId:string):Promise<UserEntity>{
    const user = await this.UserRepo.findOne({
        where:{
            id:userId,
            deleted:false
        }
    })
    if(!user){
        throw new NotFoundError("用户不存在")
    }
    return user
   }

   async deleteUser(userId:string):Promise<void>{
        const user = await this.findByUsername(userId) as UserEntity
        user.deleted = true
        await this.UserRepo.save(user)
   }

   async register(input:{username:string,password:string,email?:string,
    realName?:string,requireEmailVerification?:boolean}):Promise<{userId:string;emailVerificationRequired?:boolean}>{
        const exists = await this.findByUsername(input.username)
        if(exists){
            throw new ConflictException("用户名已存在")
        }
        if(input.email){
            const emailUsed = await this.finByEmail(input.email);
            if (emailUsed) {
                throw new ConflictException("邮箱名已存在")
            }
        }
        // 生成雪花ID
        const userId = nextSnowFlakeId();
        const needVerify = input.requireEmailVerification ?? !!input.email
        const user = this.UserRepo.create({
            id:userId,
            username:input.username,
            password:await hash(input.password,10),
            realName:input.realName ?? null,
            status:needVerify ? 0 : 1,
            emailVerified:needVerify ? 0 : 1
        });
        await this.UserRepo.save(user);   
        await this.assignRole(userId , RoleCode.USER)     
        return {
            userId,
            emailVerificationRequired:needVerify
        }
   }

   async assignRole(userId:string,roleCode:string):Promise<void>{
    const role = await this.roleRepo.findOne({where:{roleCode}})
    if(!role){
        throw new NotFoundException('角色不存在')
    }
    const exists = await this.userRoleRepo.findOne({
        where:{
            userId:userId,
            roleId:role.id
        }
    })
    if(exists) return;
    const userRole = this.userRoleRepo.create({
        id:nextSnowFlakeId(),
        userId,
        roleId:role.id
    })
    await this.userRoleRepo.save(userRole)
   }

   async finByEmail(email:string):Promise<UserEntity | null>{
        return this.UserRepo.findOne({where:{email,deleted:false}})
   }


   async activateEamil(userId:string):Promise<string>{
    const user = await this.findByIdOrThrow(userId);
    if(user.emailVerified === 1){
        return '账户已激活，请直接登录'
    }
    user.emailVerified = 1
    user.status = 1
    await this.UserRepo.save(user)
    return '账户激活成功，请登录';
   }
}
