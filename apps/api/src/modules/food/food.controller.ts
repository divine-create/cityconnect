import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { User, FoodOrderStatus } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { CreateFoodOrderDto } from './dto/create-food-order.dto';
import { UpdateFoodOrderStatusDto } from './dto/update-food-order-status.dto';
import { RateRestaurantDto } from './dto/rate-restaurant.dto';
import { PauseOrdersDto } from './dto/pause-orders.dto';
import { ReorderMenuDto } from './dto/reorder-menu.dto';

@Controller('food')
export class FoodController {
  constructor(
    private readonly restaurantService: RestaurantService,
    private readonly menuService: MenuService,
    private readonly foodOrderService: FoodOrderService,
  ) {}

  // ── Public: browse ────────────────────────────────────────────────────────

  @Get('restaurants')
  @Public()
  async getDistrictRestaurants(
    @Query('district_id') districtId: string,
    @Query('cuisine_type') cuisineType?: string,
    @Query('search') search?: string,
  ) {
    if (!districtId) throw new BadRequestException('district_id is required');
    return this.restaurantService.getDistrictRestaurants(districtId, cuisineType, search);
  }

  // NOTE: static /me routes declared before parameterized /:id to prevent shadowing

  @Post('restaurants')
  async onboardRestaurant(@CurrentUser() user: User, @Body() dto: CreateRestaurantDto) {
    return this.restaurantService.onboardRestaurant(user.id, dto);
  }

  @Get('restaurants/me')
  async getMyRestaurant(@CurrentUser() user: User) {
    return this.restaurantService.getRestaurantByUserId(user.id);
  }

  @Patch('restaurants/me')
  async updateRestaurant(@CurrentUser() user: User, @Body() dto: Partial<CreateRestaurantDto>) {
    return this.restaurantService.updateRestaurant(user.id, dto);
  }

  @Post('restaurants/me/pause')
  async pauseOrders(@CurrentUser() user: User, @Body() dto: PauseOrdersDto) {
    return this.restaurantService.pauseOrders(user.id, dto.minutes);
  }

  @Post('restaurants/me/resume')
  async resumeOrders(@CurrentUser() user: User) {
    return this.restaurantService.resumeOrders(user.id);
  }

  @Get('restaurants/me/menu')
  async getMyMenu(@CurrentUser() user: User) {
    return this.menuService.getOwnMenu(user.id);
  }

  @Post('restaurants/me/menu')
  async addMenuItem(@CurrentUser() user: User, @Body() dto: CreateMenuItemDto) {
    return this.menuService.addMenuItem(user.id, dto);
  }

  // NOTE: declared before /menu/:itemId so "reorder" isn't captured as an itemId.
  @Patch('restaurants/me/menu/reorder')
  async reorderMenu(@CurrentUser() user: User, @Body() dto: ReorderMenuDto) {
    return this.menuService.reorderMenu(user.id, dto.ids);
  }

  @Patch('restaurants/me/menu/:itemId')
  async updateMenuItem(
    @CurrentUser() user: User,
    @Param('itemId') itemId: string,
    @Body() dto: Partial<CreateMenuItemDto>,
  ) {
    return this.menuService.updateMenuItem(user.id, itemId, dto);
  }

  @Delete('restaurants/me/menu/:itemId')
  async deleteMenuItem(@CurrentUser() user: User, @Param('itemId') itemId: string) {
    return this.menuService.deleteMenuItem(user.id, itemId);
  }

  @Get('restaurants/me/orders')
  async getRestaurantOrders(
    @CurrentUser() user: User,
    @Query('status') status?: FoodOrderStatus,
  ) {
    const restaurant = await this.restaurantService.getRestaurantByUserId(user.id);
    return this.foodOrderService.getRestaurantOrders(restaurant.id, status);
  }

  @Patch('restaurants/me/orders/:orderId/status')
  async updateFoodOrderStatus(
    @CurrentUser() user: User,
    @Param('orderId') orderId: string,
    @Body() dto: UpdateFoodOrderStatusDto,
  ) {
    return this.foodOrderService.updateFoodOrderStatus(user.id, orderId, dto);
  }

  @Get('restaurants/:id')
  @Public()
  async getRestaurant(@Param('id') restaurantId: string) {
    return this.restaurantService.getRestaurantById(restaurantId);
  }

  @Get('restaurants/:id/menu')
  @Public()
  async getRestaurantMenu(@Param('id') restaurantId: string) {
    return this.menuService.getRestaurantMenu(restaurantId);
  }

  // ── Protected: customer orders ────────────────────────────────────────────

  @Post('orders')
  async createFoodOrder(@CurrentUser() user: User, @Body() dto: CreateFoodOrderDto) {
    return this.foodOrderService.createFoodOrder(user.id, dto);
  }

  @Get('orders/my')
  async getCustomerOrders(@CurrentUser() user: User) {
    return this.foodOrderService.getCustomerOrders(user.id);
  }

  @Post('orders/:orderId/rate')
  async rateRestaurant(@CurrentUser() user: User, @Param('orderId') orderId: string, @Body() dto: RateRestaurantDto) {
    dto.order_id = orderId;
    return this.foodOrderService.rateRestaurant(user.id, dto);
  }
}
