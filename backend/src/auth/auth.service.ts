import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { LoginDto } from '../dto/auth.dto.js';
import {AuthUser} from './auth-user.interface.js'
import {JwtService} from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config';

// 登录结果
export interface LoginResult {
  accessToken: string; // 访问令牌
  refreshToken: string; // 刷新令牌
  tokenType: 'Bearer';
  expiresIn: number;
  userInfo:AuthUser,
}


interface TokenPayload{
  sub:string,
  username:string,
  type:'access'|'refresh'
}

@Injectable()
export class AuthService {
    constructor(
      private readonly userService:UserService,
      private readonly jwtService:JwtService,
      private readonly config:ConfigService
    ){}


    async login(dto:LoginDto):Promise<LoginResult>{
      // 返回规定好的有各种参数身份认证的user
        const user = await this.userService.validateCredentials(dto.username,dto.password);

        console.log(user);
        await this.userService.touchLastLogin(user.userId)

        return {
          accessToken:this.signAccessToken(user),
          refreshToken:this.signRefreshToken(user),
          tokenType:'Bearer',
          userInfo:user,
          expiresIn:this.accessExpiresSeconds()
        }
        
    }

    private accessExpiresSeconds(): number {
    const raw = this.accessExpires();
    const match = /^(\d+)([smhd])$/.exec(raw);
    if (!match) return 7200;
    const n = Number(match[1]);
    const unit = match[2];
    if (unit === 's') return n;
    if (unit === 'm') return n * 60;
    if (unit === 'h') return n * 3600;
    return n * 86400;
  }

    private signAccessToken(user:AuthUser):string{
      const payload:TokenPayload = {
        sub:user.userId,
        username:user.username,
        type:'access'
      }

      return this.jwtService.sign(payload,{
        expiresIn:this.accessExpires()as `${number}${'s'|'m'|'h'|'d'}`
      })
    }

   private signRefreshToken(user: AuthUser) :string {
    const payload: TokenPayload = {
      sub: user.userId,
      username: user.username,
      type: 'refresh'
    }
    return this.jwtService.sign(payload, {
      expiresIn: this.refreshExpires() as `${number}${'s'|'m'|'h'|'d'}`
    })
  }

    private refreshExpires() :string {
    return this.config.get<string>('JWT_REFRESH_EXPIRES','7d')
  }

   private accessExpires():string{
      return this.config.get<string>('JWT_ACCESS_EXPIRES','2h')
    }

    async refresh(refreshToken:string):Promise<LoginResult>{
      let payload:TokenPayload
      try {
        payload = this.jwtService.verify(refreshToken)
        console.log(payload,'????')
      } catch (error) {
        throw new UnauthorizedException("refresh token 无效或已经过期")
      }
      const user = await this.userService.buildAuthUser(payload.sub);

      return this.buildLoginResult(user)

    }

    private buildLoginResult(user:AuthUser):LoginResult{
         return {
          accessToken:this.signAccessToken(user),
          refreshToken:this.signRefreshToken(user),
          tokenType:'Bearer',
          userInfo:user,
          expiresIn:this.accessExpiresSeconds()
        }
    }


    getMe(userId:string):Promise<AuthUser>{
      return this.userService.buildAuthUser(userId)
    }

    async getReviewerIds(){
      return ["1111"]
    }
    
    
}
