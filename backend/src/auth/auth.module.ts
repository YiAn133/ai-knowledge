import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UserModule } from '../user/user.module.js';
import {JwtModule} from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config';
import {APP_GUARD} from '@nestjs/core'
import {jwtAuthGuard} from './jwt-auth.guard.js'
import {JwtStrategy} from './jwt.strategy.js'
import {PermissionGuard} from './permission.guard.js'
import {RolesGuard} from './roles.guard.js'
import {EmailActivationService} from './email-activation.service.js'
import { EmailService } from './email.service.js';

@Module({
  imports: [UserModule,JwtModule.registerAsync({
    inject:[ConfigService],
    useFactory:(config:ConfigService) => {
      return{secret:config.get<string>('JWT_SECRET','dev-secret-change-me'),}
    }
    
  })],
  controllers: [AuthController],
  providers: [AuthService, EmailActivationService,EmailService,
    JwtStrategy,{
    provide:APP_GUARD,
    useClass:jwtAuthGuard
  },
    {
    provide:APP_GUARD,
    useClass:RolesGuard
  },
  {
    provide:APP_GUARD,
    useClass:PermissionGuard
  },
 

],
})
export class AuthModule {}
