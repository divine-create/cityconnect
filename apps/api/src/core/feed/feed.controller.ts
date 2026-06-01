import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Public } from '../auth/auth.decorator';
import { CityNoticeDto } from './dto/city-notice.dto';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(
    private readonly feedService: FeedService,
    private readonly config: ConfigService,
  ) {}

  // Public: the district feed powers the logged-out homepage ("what's happening
  // in <district>"). District comes from the query param, falling back to the
  // launch district so anonymous visitors still see local activity.
  @Public()
  @Get()
  getFeed(
    @Query('districtId') districtId?: string,
    @Query('cursor') cursor?: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    const effectiveLimit = Math.min(limit, 50);
    const district =
      districtId ??
      this.config.get<string>('LAUNCH_DISTRICT_ID') ??
      'yaba-lagos';
    return this.feedService.getDistrictFeed(district, cursor, effectiveLimit);
  }

  @Post('notice')
  createNotice(@Body() dto: CityNoticeDto) {
    return this.feedService.createCityNotice(dto.district_id, dto);
  }
}
