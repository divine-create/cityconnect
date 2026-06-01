import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EventBus } from '../../platform/event-bus';
import { DispatchBus } from '../../platform/dispatch-bus';
import { PaymentsService } from '../../core/payments/payments.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobStatusDto } from './dto/update-job-status.dto';

const VALID_TRANSITIONS: Record<string, string[]> = {
  ASSIGNED: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: ['DELIVERED', 'CANCELLED'],
};

@Injectable()
export class JobService {
  private readonly logger = new Logger(JobService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBus,
    private readonly dispatchBus: DispatchBus,
    private readonly paymentsService: PaymentsService,
  ) {}

  async createJob(dto: CreateJobDto): Promise<any> {
    return this.prisma.deliveryJob.create({
      data: {
        source_module: dto.source_module,
        source_order_id: dto.source_order_id,
        status: 'PENDING',
        pickup_address: dto.pickup_address,
        pickup_lat: dto.pickup_lat,
        pickup_lng: dto.pickup_lng,
        dropoff_address: dto.dropoff_address,
        dropoff_lat: dto.dropoff_lat,
        dropoff_lng: dto.dropoff_lng,
        customer_id: dto.customer_id,
        customer_phone: dto.customer_phone,
        fee: dto.fee ?? 500,
      },
    });
  }

  async getPendingJobs(districtId?: string): Promise<any[]> {
    return this.prisma.deliveryJob.findMany({
      where: { status: 'PENDING', rider_id: null },
      orderBy: { created_at: 'asc' },
    });
  }

  async getJobById(jobId: string): Promise<any> {
    const job = await this.prisma.deliveryJob.findUnique({
      where: { id: jobId },
      include: { rider: true },
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async acceptJob(userId: string, jobId: string): Promise<any> {
    const rider = await this.prisma.rider.findUnique({ where: { user_id: userId } });
    if (!rider) throw new NotFoundException('Rider not found');
    if (!rider.is_online) throw new BadRequestException('Rider must be online to accept jobs');
    if (!rider.is_verified) throw new BadRequestException('Rider must be verified to accept jobs');

    const job = await this.prisma.deliveryJob.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (job.status !== 'PENDING' || job.rider_id !== null) {
      throw new ConflictException('Job already taken');
    }

    return this.prisma.deliveryJob.update({
      where: { id: jobId },
      data: {
        rider_id: rider.id,
        status: 'ASSIGNED',
        assigned_at: new Date(),
      },
    });
  }

  async updateJobStatus(userId: string, jobId: string, dto: UpdateJobStatusDto): Promise<any> {
    const rider = await this.prisma.rider.findUnique({ where: { user_id: userId } });
    if (!rider) throw new NotFoundException('Rider not found');

    const job = await this.prisma.deliveryJob.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (job.rider_id !== rider.id) throw new ForbiddenException('Job not assigned to you');

    const allowed = VALID_TRANSITIONS[job.status];
    if (!allowed || !allowed.includes(dto.status)) {
      throw new BadRequestException(`Cannot transition from ${job.status} to ${dto.status}`);
    }

    const timestamps: Record<string, Date> = {};
    if (dto.status === 'PICKED_UP') timestamps.picked_up_at = new Date();
    if (dto.status === 'DELIVERED') timestamps.delivered_at = new Date();

    const updated = await this.prisma.deliveryJob.update({
      where: { id: jobId },
      data: { status: dto.status as any, ...timestamps },
    });

    if (dto.status === 'DELIVERED') {
      // Pay the rider
      try {
        const riderWallet = await this.paymentsService.getWallet(rider.user_id);
        await this.paymentsService.creditWallet(
          riderWallet.id,
          updated.fee.toNumber(),
          `Delivery payout: ${jobId}`,
          { job_id: jobId },
        );
      } catch (err) {
        this.logger.error(`Rider credit failed for job ${jobId}: ${err}`);
      }

      // Notify source vertical that delivery is complete
      if (updated.source_module && updated.source_order_id) {
        await this.dispatchBus.emit({
          type: 'DELIVERY_JOB_COMPLETED',
          source_module: updated.source_module,
          source_order_id: updated.source_order_id,
          rider_user_id: rider.user_id,
          delivery_fee: updated.fee.toNumber(),
        });
      }

      await this.eventBus.emit({
        type: 'AREA_DELIVERY_ACTIVE',
        district_id: rider.district_id,
        eta_minutes: 20,
      });
    }

    return updated;
  }

  async getRiderJobs(userId: string, status?: string): Promise<any[]> {
    const rider = await this.prisma.rider.findUnique({ where: { user_id: userId } });
    if (!rider) throw new NotFoundException('Rider not found');

    return this.prisma.deliveryJob.findMany({
      where: { rider_id: rider.id, ...(status && { status: status as any }) },
      orderBy: { created_at: 'desc' },
    });
  }

  async getCustomerJobs(customerId: string): Promise<any[]> {
    return this.prisma.deliveryJob.findMany({
      where: { customer_id: customerId },
      include: { rider: true },
      orderBy: { created_at: 'desc' },
    });
  }
}
