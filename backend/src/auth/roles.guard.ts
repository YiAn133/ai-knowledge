import { CanActivate,ExecutionContext,ForbiddenException,Injectable } from "@nestjs/common"; 
import {Reflector} from '@nestjs/core'
import type { AuthUser } from "./auth-user.interface.js"; 
import {ROLES_KEY} from './decorators/roles.decorator.js'
import { IS_PUBLIC_KEY } from "./decorators/public.decorators.js";
import { RoleCodeValue } from "../common/constants/roles.js";

@Injectable()
export class RolesGuard implements CanActivate{
    constructor(private readonly refleftor:Reflector){}
    
    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.refleftor.getAllAndOverride<boolean>(IS_PUBLIC_KEY,[context.getHandler(),context.getClass()])
        if(isPublic){
            return true
        }

        const requireRoles = this.refleftor.getAllAndOverride<RoleCodeValue[]>(ROLES_KEY,[context.getHandler(),context.getClass()])
        if(!requireRoles?.length){
            return true
        }
        const request = context.switchToHttp().getRequest<{user?:AuthUser}>()
        const user = request.user;
        if(!user?.roles?.length){
            throw new ForbiddenException('权限不足？')
        }
        const ok = requireRoles.some(role => user.roles.includes(role))
        if(!ok){
            throw new ForbiddenException('权限不足')
        }
        return true

    }
}