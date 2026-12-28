// 自定义装饰器 CurrentUser 用从req.user中获取当前用户信息
import { createParamDecorator,ExecutionContext } from "@nestjs/common"; 

import { AuthUser } from "../auth-user.interface.js"; 

export const CurrentUser = createParamDecorator((_data:unknown,ctx:ExecutionContext):AuthUser => {
    const requset = ctx.switchToHttp().getRequest<{user:AuthUser}>()
    return requset.user
})