import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AdminUser } from '@prisma/client';
import { AdminAuthService } from './admin-auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { CurrentAdmin } from './decorators/current-admin.decorator';
import { AdminGuard, Public } from './admin.guard';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Post('login')
  @Public()
  login(@Body() dto: AdminLoginDto) {
    return this.adminAuthService.login(dto);
  }

  @Get('me')
  @UseGuards(AdminGuard)
  me(@CurrentAdmin() admin: AdminUser) {
    return this.adminAuthService.getMe(admin.id);
  }
}
