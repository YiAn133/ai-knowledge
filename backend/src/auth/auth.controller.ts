import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto,RefreshTokenDto } from '../dto/auth.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async create(@Body() user:LoginDto){
    return this.authService.login(user)
  }

  // 刷新令牌
  @Post('refresh')
  refresh(@Body() dto:RefreshTokenDto){
    return this.authService.refresh(dto.refreshToken)
  }
}
