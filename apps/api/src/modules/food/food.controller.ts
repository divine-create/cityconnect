import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, BadRequestException,
} from '@nestjs/common';
import { User, FoodOrderStatus } from '@prisma/client';
import { Public, CurrentUser } from '../../core/auth/auth.decorator';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
import { MenuCategoryService } from './menu-category.service';
import { AnalyticsService } from './analytics.service';
import { PromoService } from './promo.service';
import { AnnouncementService } from './announcement.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { CreateFoodOrderDto } from './dto/create-food-order.dto';
import { UpdateFoodOrderStatusDto } from './dto/update-food-order-status.dto';
import { RateRestaurantDto } from './dto/rate-restaurant.dto';
import { PauseOrdersDto } from './dto/pause-orders.dto';
import { ReorderMenuDto } from './dto/reorder-menu.dto';
import { UpdateRestaurantSettingsDto } from './dto/update-restaurant-settings.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ReorderCategoriesDto } from './dto/reorder-categories.dto';
import { CreatePromoDto } from './dto/create-promo.dto';
import { UpdatePromoDto } from './dto/update-promo.dto';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { ToggleItemAvailabilityDto } from './dto/toggle-item-availability.dto';

@Controller('food')
export class FoodController {
  constructor(
    private readonly restaurantService: RestaurantService,
    private readonly menuService: MenuService,
    private readonly foodOrderService: FoodOrderService,
    private readonly categoryService: MenuCategoryService,
    private readonly analyticsService: AnalyticsService,
    private readonly promoService: PromoService,
    private readonly announcementService: AnnouncementService,
  ) {}

  // ═══════════════════════════════════════════════════════════════════════
  // 1. PUBLIC: List restaurants
  // ═══════════════════════════════════════════════════════════════════════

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

  // ═══════════════════════════════════════════════════════════════════════
  // 2. AUTH: Onboarding + /me (before /:id to avoid param shadowing)
  // ═══════════════════════════════════════════════════════════════════════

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

  @Patch('restaurants/me/settings')
  async updateRestaurantSettings(@CurrentUser() user: User, @Body() dto: UpdateRestaurantSettingsDto) {
    return this.restaurantService.updateSettings(user.id, dto);
  }

  @Post('restaurants/me/pause')
  async pauseOrders(@CurrentUser() user: User, @Body() dto: PauseOrdersDto) {
    return this.restaurantService.pauseOrders(user.id, dto.minutes);
  }

  @Post('restaurants/me/resume')
  async resumeOrders(@CurrentUser() user: User) {
    return this.restaurantService.resumeOrders(user.id);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 3. AUTH: Menu management (/me)
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/menu')
  async getMyMenu(@CurrentUser() user: User) {
    return this.menuService.getOwnMenu(user.id);
  }

  @Post('restaurants/me/menu')
  async addMenuItem(@CurrentUser() user: User, @Body() dto: CreateMenuItemDto) {
    return this.menuService.addMenuItem(user.id, dto);
  }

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

  @Patch('restaurants/me/menu/:itemId/availability')
  async toggleItemAvailability(
    @CurrentUser() user: User,
    @Param('itemId') itemId: string,
    @Body() dto: ToggleItemAvailabilityDto,
  ) {
    return this.menuService.toggleAvailability(user.id, itemId, dto.is_available);
  }

  @Patch('restaurants/me/menu/bulk-availability')
  async bulkToggleAvailability(
    @CurrentUser() user: User,
    @Body() body: { item_ids: string[]; is_available: boolean },
  ) {
    return this.menuService.bulkToggleAvailability(user.id, body.item_ids, body.is_available);
  }

  @Delete('restaurants/me/menu/:itemId')
  async deleteMenuItem(@CurrentUser() user: User, @Param('itemId') itemId: string) {
    return this.menuService.deleteMenuItem(user.id, itemId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 4. AUTH: Categories (/me)
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/categories')
  async getMyCategories(@CurrentUser() user: User) {
    return this.categoryService.getCategories(user.id);
  }

  @Post('restaurants/me/categories')
  async createCategory(@CurrentUser() user: User, @Body() dto: CreateCategoryDto) {
    return this.categoryService.createCategory(user.id, dto);
  }

  @Patch('restaurants/me/categories/reorder')
  async reorderCategories(@CurrentUser() user: User, @Body() dto: ReorderCategoriesDto) {
    return this.categoryService.reorderCategories(user.id, dto.ids);
  }

  @Patch('restaurants/me/categories/:categoryId')
  async updateCategory(
    @CurrentUser() user: User,
    @Param('categoryId') categoryId: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoryService.updateCategory(user.id, categoryId, dto);
  }

  @Delete('restaurants/me/categories/:categoryId')
  async deleteCategory(@CurrentUser() user: User, @Param('categoryId') categoryId: string) {
    return this.categoryService.deleteCategory(user.id, categoryId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 5. AUTH: Orders (/me)
  // NOTE: /me/orders/history before /me/orders/:orderId to prevent shadowing
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/orders')
  async getRestaurantOrders(
    @CurrentUser() user: User,
    @Query('status') status?: FoodOrderStatus,
  ) {
    const restaurant = await this.restaurantService.getRestaurantByUserId(user.id);
    return this.foodOrderService.getRestaurantOrders(restaurant.id, status);
  }

  @Get('restaurants/me/orders/history')
  async getRestaurantOrderHistory(
    @CurrentUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const restaurant = await this.restaurantService.getRestaurantByUserId(user.id);
    return this.foodOrderService.getRestaurantOrderHistory(restaurant.id, {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      from, to,
    });
  }

  @Get('restaurants/me/orders/:orderId')
  async getOrderDetail(@CurrentUser() user: User, @Param('orderId') orderId: string) {
    return this.foodOrderService.getOrderWithUpdates(orderId);
  }

  @Patch('restaurants/me/orders/:orderId/status')
  async updateFoodOrderStatus(
    @CurrentUser() user: User,
    @Param('orderId') orderId: string,
    @Body() dto: UpdateFoodOrderStatusDto,
  ) {
    return this.foodOrderService.updateFoodOrderStatus(user.id, orderId, dto);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 6. AUTH: Analytics (/me)
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/analytics/summary')
  async getAnalyticsSummary(@CurrentUser() user: User) {
    return this.analyticsService.getTodaySummary(user.id);
  }

  @Get('restaurants/me/analytics/trends')
  async getAnalyticsTrends(@CurrentUser() user: User, @Query('days') days?: string) {
    return this.analyticsService.getTrends(user.id, days ? parseInt(days, 10) : 7);
  }

  @Get('restaurants/me/analytics/top-items')
  async getTopItems(@CurrentUser() user: User, @Query('limit') limit?: string) {
    return this.analyticsService.getTopItems(user.id, limit ? parseInt(limit, 10) : 10);
  }

  @Get('restaurants/me/analytics/ratings')
  async getRecentRatings(@CurrentUser() user: User, @Query('limit') limit?: string) {
    return this.analyticsService.getRecentRatings(user.id, limit ? parseInt(limit, 10) : 20);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 7. AUTH: Promos (/me)
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/promos')
  async getPromos(@CurrentUser() user: User) {
    return this.promoService.getPromos(user.id);
  }

  @Post('restaurants/me/promos')
  async createPromo(@CurrentUser() user: User, @Body() dto: CreatePromoDto) {
    return this.promoService.createPromo(user.id, dto);
  }

  @Patch('restaurants/me/promos/:promoId')
  async updatePromo(
    @CurrentUser() user: User,
    @Param('promoId') promoId: string,
    @Body() dto: UpdatePromoDto,
  ) {
    return this.promoService.updatePromo(user.id, promoId, dto);
  }

  @Delete('restaurants/me/promos/:promoId')
  async deletePromo(@CurrentUser() user: User, @Param('promoId') promoId: string) {
    return this.promoService.deletePromo(user.id, promoId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 8. AUTH: Announcements (/me)
  // ═══════════════════════════════════════════════════════════════════════

  @Get('restaurants/me/announcements')
  async getMyAnnouncements(@CurrentUser() user: User) {
    return this.announcementService.getAnnouncements(user.id);
  }

  @Post('restaurants/me/announcements')
  async createAnnouncement(@CurrentUser() user: User, @Body() dto: CreateAnnouncementDto) {
    return this.announcementService.createAnnouncement(user.id, dto);
  }

  @Patch('restaurants/me/announcements/:announcementId/toggle')
  async toggleAnnouncement(
    @CurrentUser() user: User,
    @Param('announcementId') announcementId: string,
    @Body() body: { is_active: boolean },
  ) {
    return this.announcementService.toggleAnnouncement(user.id, announcementId, body.is_active);
  }

  @Delete('restaurants/me/announcements/:announcementId')
  async deleteAnnouncement(
    @CurrentUser() user: User,
    @Param('announcementId') announcementId: string,
  ) {
    return this.announcementService.deleteAnnouncement(user.id, announcementId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 9. PUBLIC: Get single restaurant + menu by ID (after /me routes!)
  // ═══════════════════════════════════════════════════════════════════════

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

  @Get('restaurants/:id/categories')
  @Public()
  async getRestaurantCategories(@Param('id') restaurantId: string) {
    return this.categoryService.getPublicCategories(restaurantId);
  }

  @Get('restaurants/:id/announcements')
  @Public()
  async getRestaurantAnnouncements(@Param('id') restaurantId: string) {
    return this.announcementService.getActiveAnnouncements(restaurantId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 10. AUTH: Customer orders
  // ═══════════════════════════════════════════════════════════════════════

  @Post('orders')
  async createFoodOrder(@CurrentUser() user: User, @Body() dto: CreateFoodOrderDto) {
    return this.foodOrderService.createFoodOrder(user.id, dto);
  }

  @Get('orders/my')
  async getCustomerOrders(@CurrentUser() user: User) {
    return this.foodOrderService.getCustomerOrders(user.id);
  }

  @Get('orders/:orderId')
  async getOrderDetailPublic(@Param('orderId') orderId: string) {
    return this.foodOrderService.getOrderWithUpdates(orderId);
  }

  @Post('orders/:orderId/rate')
  async rateRestaurant(@CurrentUser() user: User, @Param('orderId') orderId: string, @Body() dto: RateRestaurantDto) {
    dto.order_id = orderId;
    return this.foodOrderService.rateRestaurant(user.id, dto);
  }
}
