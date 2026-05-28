import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { RiderService } from './rider.service';
import { JobService } from './job.service';
import { RegisterRiderDto } from './dto/register-rider.dto';
import { UpdateRiderStatusDto } from './dto/update-rider-status.dto';
import { UpdateRiderLocationDto } from './dto/update-rider-location.dto';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobStatusDto } from './dto/update-job-status.dto';

@Controller('delivery')
export class DeliveryController {
  constructor(
    private readonly riderService: RiderService,
    private readonly jobService: JobService,
  ) {}

  // ── Public ────────────────────────────────────────────────────────────────

  // NOTE: static routes declared before parameterized /:id to prevent shadowing

  @Get('jobs/pending')
  @Public()
  async getPendingJobs(@Query('district_id') districtId?: string) {
    return this.jobService.getPendingJobs(districtId);
  }

  // ── Rider endpoints ────────────────────────────────────────────────────────

  @Post('riders/register')
  async registerRider(@CurrentUser() user: User, @Body() dto: RegisterRiderDto) {
    return this.riderService.registerRider(user.id, dto);
  }

  @Get('riders/me')
  async getRiderProfile(@CurrentUser() user: User) {
    return this.riderService.getRiderByUserId(user.id);
  }

  @Get('riders/me/stats')
  async getRiderStats(@CurrentUser() user: User) {
    return this.riderService.getRiderStats(user.id);
  }

  @Patch('riders/me/status')
  async updateRiderStatus(@CurrentUser() user: User, @Body() dto: UpdateRiderStatusDto) {
    return this.riderService.updateRiderStatus(user.id, dto);
  }

  @Patch('riders/me/location')
  async updateRiderLocation(@CurrentUser() user: User, @Body() dto: UpdateRiderLocationDto) {
    return this.riderService.updateRiderLocation(user.id, dto);
  }

  @Get('riders/online')
  async getOnlineRiders(@CurrentUser() _user: User, @Query('district_id') districtId: string) {
    return this.riderService.getOnlineRiders(districtId);
  }

  // ── Job endpoints ──────────────────────────────────────────────────────────

  // NOTE: static routes (/mine, /customer) declared before parameterized /:id

  @Get('jobs/mine')
  async getRiderJobs(@CurrentUser() user: User, @Query('status') status?: string) {
    return this.jobService.getRiderJobs(user.id, status);
  }

  @Get('jobs/customer')
  async getCustomerJobs(@CurrentUser() user: User) {
    return this.jobService.getCustomerJobs(user.id);
  }

  @Post('jobs')
  async createJob(@Body() dto: CreateJobDto) {
    return this.jobService.createJob(dto);
  }

  @Get('jobs/:id')
  @Public()
  async getJobById(@Param('id') id: string) {
    return this.jobService.getJobById(id);
  }

  @Post('jobs/:id/accept')
  async acceptJob(@CurrentUser() user: User, @Param('id') id: string) {
    return this.jobService.acceptJob(user.id, id);
  }

  @Patch('jobs/:id/status')
  async updateJobStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateJobStatusDto,
  ) {
    return this.jobService.updateJobStatus(user.id, id, dto);
  }
}
