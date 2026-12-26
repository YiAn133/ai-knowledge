import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UserModule } from '../user/user.module.js';
import {JwtModule} from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config';
import {APP_GUARD} from '@nestjs/core'

@Module({
  imports: [UserModule,JwtModule.registerAsync({
    inject:[ConfigService],
    useFactory:(config:ConfigService) => {
      return{secret:config.get<string>('JWT_SECRET','dev-secret-change-me'),}
    }
    
  })],
  controllers: [AuthController],
  providers: [AuthService,{
    provide:APP_GUARD,
    useClass:jwtAuthGuard
  }],
})
export class AuthModule {}
