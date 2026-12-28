// 权限守卫
import { CanActivate,ExecutionContext,ForbiddenException,Injectable } from "@nestjs/common"; 
// 反射
import { Reflector } from '@nestjs/core'
import  type { AuthUser } from "./auth-user.interface.js"; 
import { RoleCode } from "../common/constants/roles.js";
import {PERMISSION_KEY} from './decorators/require-permission.decorator.js'

@Injectable()
export class PermissionGuard implements CanActivate{
    constructor(private readonly reflector:Reflector){}

    canActivate(context: ExecutionContext): boolean{
        const require = this.reflector.getAllAndOverride<string[]>(PERMISSION_KEY,[context.getHandler(),context.getClass()])
        console.log(require,'----------------');
        if(!require?.length){
            return true
        }
        const request = context.switchToHttp().getRequest<{user?:AuthUser}>()
        const user = request.user
        console.log(user,"permission-guard");
        
        if(!user){
            throw new ForbiddenException("权限不足")
        }
        if(user.roles.includes(RoleCode.ADMIN)){
            return true
        }

        const owned = new Set(user.permissions ?? [])

        // 检查用户是否有required中的任意一个权限
        const ok = require.some(p => owned.has(p))
        if(!ok){
            throw new ForbiddenException("权限不足")
        }

        return true
    }

}