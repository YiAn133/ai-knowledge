import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { LoginDto } from '../dto/auth.dto.js';

// 登录结果
export interface LoginResult {
  accessToken: string; // 访问令牌
  refreshToken: string; // 刷新令牌
  tokenType: 'Bearer';
  expiresIn: number;
}


@Injectable()
export class AuthService {
    constructor(private readonly userService:UserService){}


    async login(dto:LoginDto):Promise<LoginResult>{
        const user = await this.userService.validateCredentials(dto.username,dto.password);

        console.log(user);
        await this.userService.touchLastLogin(user.userId)

        return {
          accessToken:'1234',
          refreshToken:"12345",
           tokenType:'Bearer',
           expiresIn:123
        }
        
    }
}
