import {Injectable, UnauthorizedException} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {PassportStrategy} from '@nestjs/passport'
import {Strategy, ExtractJwt} from 'passport-jwt'
import { AuthService } from './auth.service.js'
import { UserService } from '../user/user.service.js'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
      configService:ConfigService,
        private readonly userService:UserService
    ){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET', 'dev-secret-change-me'),
        })
    }

    validate(payload: { sub: string; username: string; type: string }) {
        if(payload.type !== 'access'){
            throw new UnauthorizedException("无效的access token")
        }
        console.log(payload,'?????????????????????????');
        
        return this.userService.buildAuthUser(payload.sub)
    }

  

}