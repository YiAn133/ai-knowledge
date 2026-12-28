import {ExecutionContext,Injectable, UnauthorizedException} from '@nestjs/common'
import { AuthGuard} from '@nestjs/passport'
import { Observable } from 'rxjs';
// 读取类和方法上的元数据,常在守卫中获取数据
import { Reflector }  from '@nestjs/core'
import { IS_PUBLIC_KEY } from './decorators/public.decorators.js'

@Injectable()
export class jwtAuthGuard extends AuthGuard('jwt'){
    constructor(private readonly reflector:Reflector){
        super();
    }
    canActivate(context: ExecutionContext){

        const isPublic =  this.reflector.getAllAndOverride(IS_PUBLIC_KEY,
            [context.getHandler(),context.getClass()])
        console.log(isPublic,'////');
        if(isPublic){
            return true
        }
        
        console.log('canActive','----------');
        return super.canActivate(context)      
    }

    handleRequest<TUser>(err: any, user: any, info: any, context: ExecutionContext, status?: any): TUser {
        if(err || !user){
            throw err ?? new UnauthorizedException("未登录或token已经失效")
        }
        console.log(user,'oooooooooooooooo');
        
        return user
    }

}