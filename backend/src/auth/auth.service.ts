import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { LoginDto, RegisterDto } from '../dto/auth.dto.js';
import {AuthUser} from './auth-user.interface.js'
import {JwtService} from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config';
import {EmailActivationService} from './email-activation.service.js'
import { EmailService } from './email.service.js';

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
      private readonly config:ConfigService,
      private readonly emailActivation:EmailActivationService,
      private readonly emailService:EmailService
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

    async register(dto:RegisterDto):Promise<{userId:string;message:string;emailVerificationRequired?:boolean}>{
      const result = await this.userService.register({
        ...dto,
        requireEmailVerification:this.requireEmailVerification()
      });

      if(result.emailVerificationRequired && dto.email){
        // 创建token，并且把生成token放入redis中
        const token =  await this.emailActivation.createToken(result.userId);
        console.log(token);
        try {
          await this.emailService.sendActivationEmail(dto.email,dto.username,token)
        } catch (error) {
          throw new BadRequestException('激活邮件发送失败,请稍后再试')
        }
      }

      return {
        userId:result.userId,
        message:'注册成功,请登录',
        emailVerificationRequired:result.emailVerificationRequired

      }
    }

    private requireEmailVerification():boolean{
      return (this.config.get<string>('ReQUIRE_EMAIL_VERIFICATION','false') === 'true')
    }
    
    async verifyEmail(token:string):Promise<{message:string}>{
      const userId = await this.emailActivation.consumeToken(token)
      if(!userId){
        throw new BadRequestException("激活连接无效或已过期")
      }
      const message = await this.userService.activateEamil(userId);
      return {
        message
      }
    }
}
