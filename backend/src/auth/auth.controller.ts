import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto,RefreshTokenDto, RegisterDto } from '../dto/auth.dto.js';
import {Public} from './decorators/public.decorators.js'
import type { AuthUser } from './auth-user.interface.js';
import {CurrentUser} from './decorators/current-user.decorator.js'
import { Roles } from './decorators/roles.decorator.js';
import { RoleCode } from '../common/constants/roles.js';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async create(@Body() user:LoginDto){
    return this.authService.login(user)
  }


  @Public()
  @Get('verify-email')
  verifyEmail(@Query('token') token:string){
    return this.authService.verifyEmail(token)
  }



  // 刷新令牌
  @Post('refresh')
  refresh(@Body() dto:RefreshTokenDto){
    return this.authService.refresh(dto.refreshToken)
  }

  @Get('/me')
  me(@CurrentUser() user:AuthUser){
    return this.authService.getMe(user.userId)

  }

  @Get('reviewer-ids')
  @Roles(RoleCode.ADMIN,RoleCode.REVIEWER)
  getReviewIds(){
    return this.authService.getReviewerIds();
  }


  @Public()
  @Post('register')
  register(@Body() dto:RegisterDto){
    return this.authService.register(dto);
  }

}
