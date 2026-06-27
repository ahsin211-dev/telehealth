import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshDto } from './dto/auth.dto';
import { Public } from '../../common/decorators';
import { ClientInfo } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto, @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null }) {
    return this.authService.register(dto, {
      ipAddress: clientInfo.ipAddress ?? undefined,
      userAgent: clientInfo.userAgent ?? undefined,
    });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto, @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null }) {
    return this.authService.login(dto, {
      ipAddress: clientInfo.ipAddress ?? undefined,
      userAgent: clientInfo.userAgent ?? undefined,
    });
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshDto, @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null }) {
    return this.authService.refresh(dto.refreshToken, {
      ipAddress: clientInfo.ipAddress ?? undefined,
      userAgent: clientInfo.userAgent ?? undefined,
    });
  }
}
