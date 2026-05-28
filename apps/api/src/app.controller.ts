import { Controller, Get, Version } from '@nestjs/common';
import { Public } from './core/auth/auth.decorator';

@Controller('health')
export class AppController {
  @Get()
  @Version('1')
  @Public()
  health() {
    return { status: 'ok', timestamp: new Date() };
  }
}
