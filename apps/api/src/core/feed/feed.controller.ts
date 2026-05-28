import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';
import { Request } from 'express';
import { CityNoticeDto } from './dto/city-notice.dto';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(
    private readonly feedService: FeedService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  getFeed(
    @Req() req: Request & { user: User },
    @Query('cursor') cursor?: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    const effectiveLimit = Math.min(limit, 50);
    const districtId =
      req.user.district_id ??
      this.config.get<string>('LAUNCH_DISTRICT_ID') ??
      'yaba-lagos';
    return this.feedService.getDistrictFeed(districtId, cursor, effectiveLimit);
  }

  @Post('notice')
  createNotice(@Body() dto: CityNoticeDto) {
    return this.feedService.createCityNotice(dto.district_id, dto);
  }
}
