import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { LandlordService } from './landlord.service';
import { PropertyService } from './property.service';
import { EnquiryService } from './enquiry.service';
import { RentService } from './rent.service';
import { CreateLandlordDto } from './dto/create-landlord.dto';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { PayRentDto } from './dto/pay-rent.dto';

@Controller('housing')
export class HousingController {
  constructor(
    private readonly landlordService: LandlordService,
    private readonly propertyService: PropertyService,
    private readonly enquiryService: EnquiryService,
    private readonly rentService: RentService,
  ) {}

  // ── Public ─────────────────────────────────────────────────────────────────

  @Get('properties')
  @Public()
  async getDistrictProperties(
    @Query('district_id') districtId: string,
    @Query('type') type?: string,
  ) {
    if (!districtId) throw new BadRequestException('district_id is required');
    return this.propertyService.getDistrictProperties(districtId, type);
  }

  // NOTE: static routes before parameterized /:id to prevent shadowing

  @Get('landlords/me')
  async getMyLandlord(@CurrentUser() user: User) {
    return this.landlordService.getLandlordByUserId(user.id);
  }

  @Get('properties/mine')
  async getLandlordProperties(@CurrentUser() user: User) {
    return this.propertyService.getLandlordProperties(user.id);
  }

  @Get('properties/:id')
  @Public()
  async getPropertyById(@Param('id') id: string) {
    return this.propertyService.getPropertyById(id);
  }

  // ── Protected: landlord ────────────────────────────────────────────────────

  @Post('landlords')
  async onboardLandlord(@CurrentUser() user: User, @Body() dto: CreateLandlordDto) {
    return this.landlordService.onboardLandlord(user.id, dto);
  }

  @Post('properties')
  async createProperty(@CurrentUser() user: User, @Body() dto: CreatePropertyDto) {
    return this.propertyService.createProperty(user.id, dto);
  }

  @Patch('properties/:id')
  async updateProperty(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdatePropertyDto,
  ) {
    return this.propertyService.updateProperty(user.id, id, dto);
  }

  // ── Protected: enquiries ───────────────────────────────────────────────────

  @Post('enquiries')
  async createEnquiry(@CurrentUser() user: User, @Body() dto: CreateEnquiryDto) {
    return this.enquiryService.createEnquiry(user.id, dto);
  }

  @Get('enquiries/mine')
  async getMyEnquiries(@CurrentUser() user: User) {
    return this.enquiryService.getMyEnquiries(user.id);
  }

  @Get('enquiries/received')
  async getLandlordEnquiries(@CurrentUser() user: User) {
    return this.enquiryService.getLandlordEnquiries(user.id);
  }

  @Get('enquiries/:id/messages')
  async getEnquiryMessages(@CurrentUser() user: User, @Param('id') id: string) {
    return this.enquiryService.getEnquiryMessages(user.id, id);
  }

  @Post('enquiries/:id/messages')
  async sendMessage(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.enquiryService.sendMessage(user.id, id, dto);
  }

  // ── Protected: rent ────────────────────────────────────────────────────────

  @Post('rent/pay')
  async payRent(@CurrentUser() user: User, @Body() dto: PayRentDto) {
    return this.rentService.payRent(user.id, dto);
  }

  @Get('tenancies/mine')
  async getMyTenancies(@CurrentUser() user: User) {
    return this.rentService.getTenancyByTenant(user.id);
  }
}
