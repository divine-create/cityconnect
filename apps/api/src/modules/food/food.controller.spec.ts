import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as request from 'supertest';
import { FoodController } from './food.controller';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
import { MenuCategoryService } from './menu-category.service';
import { AnalyticsService } from './analytics.service';
import { PromoService } from './promo.service';
import { AnnouncementService } from './announcement.service';
import { IS_PUBLIC_KEY } from '../../core/auth/auth.decorator';

const fakeUser = { id: 'user-1', phone: '+2348000000000', is_active: true };

@Injectable()
class MockJwtGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const auth = req.headers['authorization'];
    if (auth === 'Bearer valid-token') {
      req.user = fakeUser;
      return true;
    }
    return false;
  }
}

describe('FoodController (integration)', () => {
  let app: INestApplication;

  const mockRestaurantService = {
    getDistrictRestaurants: jest.fn(),
    onboardRestaurant: jest.fn(),
    getRestaurantByUserId: jest.fn(),
    updateRestaurant: jest.fn(),
    getRestaurantById: jest.fn(),
    updateSettings: jest.fn(),
    pauseOrders: jest.fn(),
    resumeOrders: jest.fn(),
  };
  const mockMenuService = {
    addMenuItem: jest.fn(),
    updateMenuItem: jest.fn(),
    getRestaurantMenu: jest.fn(),
    getOwnMenu: jest.fn(),
    deleteMenuItem: jest.fn(),
    reorderMenu: jest.fn(),
    toggleAvailability: jest.fn(),
    bulkToggleAvailability: jest.fn(),
  };
  const mockFoodOrderService = {
    createFoodOrder: jest.fn(),
    getCustomerOrders: jest.fn(),
    getRestaurantOrders: jest.fn(),
    getRestaurantOrderHistory: jest.fn(),
    getOrderWithUpdates: jest.fn(),
    updateFoodOrderStatus: jest.fn(),
    rateRestaurant: jest.fn(),
  };
  const mockCategoryService = {
    getCategories: jest.fn(),
    getPublicCategories: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
    reorderCategories: jest.fn(),
  };
  const mockAnalyticsService = {
    getTodaySummary: jest.fn(),
    getTrends: jest.fn(),
    getTopItems: jest.fn(),
    getRecentRatings: jest.fn(),
  };
  const mockPromoService = {
    getPromos: jest.fn(),
    createPromo: jest.fn(),
    updatePromo: jest.fn(),
    deletePromo: jest.fn(),
  };
  const mockAnnouncementService = {
    getAnnouncements: jest.fn(),
    getActiveAnnouncements: jest.fn(),
    createAnnouncement: jest.fn(),
    toggleAnnouncement: jest.fn(),
    deleteAnnouncement: jest.fn(),
  };

  const validOrder = {
    restaurant_id: 'rest-1',
    items: [{ menu_item_id: 'mi-1', quantity: 2 }],
    delivery_address: '1 Test St',
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [FoodController],
      providers: [
        { provide: RestaurantService, useValue: mockRestaurantService },
        { provide: MenuService, useValue: mockMenuService },
        { provide: FoodOrderService, useValue: mockFoodOrderService },
        { provide: MenuCategoryService, useValue: mockCategoryService },
        { provide: AnalyticsService, useValue: mockAnalyticsService },
        { provide: PromoService, useValue: mockPromoService },
        { provide: AnnouncementService, useValue: mockAnnouncementService },
        Reflector,
        {
          provide: APP_GUARD,
          useFactory: (r: Reflector) => new MockJwtGuard(r),
          inject: [Reflector],
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await app.close();
  });

  // ── Public browse ──────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants returns district restaurants (public)', async () => {
    mockRestaurantService.getDistrictRestaurants.mockResolvedValue([{ id: 'rest-1' }]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants?district_id=yaba-lagos')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual([{ id: 'rest-1' }]);
      });
    expect(mockRestaurantService.getDistrictRestaurants).toHaveBeenCalledWith('yaba-lagos', undefined, undefined);
  });

  it('GET /api/v1/food/restaurants returns 400 when district_id is missing', async () => {
    await request(app.getHttpServer()).get('/api/v1/food/restaurants').expect(400);
  });

  it('GET /api/v1/food/restaurants/:id returns a restaurant (public)', async () => {
    mockRestaurantService.getRestaurantById.mockResolvedValue({ id: 'rest-1' });
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/rest-1')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'rest-1' });
      });
  });

  // ── Onboarding & settings ──────────────────────────────────────────────

  it('POST /api/v1/food/restaurants requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants')
      .send({ name: 'Mama Put', district_id: 'yaba-lagos', address: '1 St' })
      .expect(403);
  });

  it('PATCH /api/v1/food/restaurants/me/settings updates settings', async () => {
    mockRestaurantService.updateSettings.mockResolvedValue({ id: 'rest-1', prep_time_min: 15 });
    await request(app.getHttpServer())
      .patch('/api/v1/food/restaurants/me/settings')
      .set('Authorization', 'Bearer valid-token')
      .send({ prep_time_min: 15 })
      .expect(200);
    expect(mockRestaurantService.updateSettings).toHaveBeenCalledWith('user-1', { prep_time_min: 15 });
  });

  // ── Menu ───────────────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants/me/menu returns the operator menu', async () => {
    mockMenuService.getOwnMenu.mockResolvedValue([{ id: 'mi-1', is_available: false }]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/menu')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockMenuService.getOwnMenu).toHaveBeenCalledWith('user-1');
  });

  it('PATCH .../menu/reorder forwards the id order', async () => {
    mockMenuService.reorderMenu.mockResolvedValue({ count: 2 });
    await request(app.getHttpServer())
      .patch('/api/v1/food/restaurants/me/menu/reorder')
      .set('Authorization', 'Bearer valid-token')
      .send({ ids: ['a', 'b'] })
      .expect(200);
    expect(mockMenuService.reorderMenu).toHaveBeenCalledWith('user-1', ['a', 'b']);
  });

  it('PATCH .../menu/:itemId/availability toggles item availability', async () => {
    mockMenuService.toggleAvailability.mockResolvedValue({ id: 'mi-1', is_available: false });
    await request(app.getHttpServer())
      .patch('/api/v1/food/restaurants/me/menu/mi-1/availability')
      .set('Authorization', 'Bearer valid-token')
      .send({ is_available: false })
      .expect(200);
    expect(mockMenuService.toggleAvailability).toHaveBeenCalledWith('user-1', 'mi-1', false);
  });

  it('DELETE /api/v1/food/restaurants/me/menu/:itemId soft-deletes an item', async () => {
    mockMenuService.deleteMenuItem.mockResolvedValue({ id: 'mi-1' });
    await request(app.getHttpServer())
      .delete('/api/v1/food/restaurants/me/menu/mi-1')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockMenuService.deleteMenuItem).toHaveBeenCalledWith('user-1', 'mi-1');
  });

  // ── Categories ─────────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants/me/categories returns categories', async () => {
    mockCategoryService.getCategories.mockResolvedValue([{ id: 'cat-1', name: 'Mains' }]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/categories')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockCategoryService.getCategories).toHaveBeenCalledWith('user-1');
  });

  it('POST /api/v1/food/restaurants/me/categories creates a category', async () => {
    mockCategoryService.createCategory.mockResolvedValue({ id: 'cat-1', name: 'Drinks' });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/categories')
      .set('Authorization', 'Bearer valid-token')
      .send({ name: 'Drinks' })
      .expect(201);
    expect(mockCategoryService.createCategory).toHaveBeenCalledWith('user-1', { name: 'Drinks' });
  });

  // ── Orders ─────────────────────────────────────────────────────────────

  it('POST /api/v1/food/orders requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/orders')
      .send(validOrder)
      .expect(403);
  });

  it('POST /api/v1/food/orders places an order when authed', async () => {
    mockFoodOrderService.createFoodOrder.mockResolvedValue({ id: 'order-1', status: 'PENDING' });
    await request(app.getHttpServer())
      .post('/api/v1/food/orders')
      .set('Authorization', 'Bearer valid-token')
      .send(validOrder)
      .expect(201)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'order-1', status: 'PENDING' });
      });
    expect(mockFoodOrderService.createFoodOrder).toHaveBeenCalledWith('user-1', validOrder);
  });

  it('POST /api/v1/food/orders rejects an invalid quantity', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/orders')
      .set('Authorization', 'Bearer valid-token')
      .send({ restaurant_id: 'rest-1', items: [{ menu_item_id: 'mi-1', quantity: 0 }] })
      .expect(400);
  });

  it('GET /api/v1/food/orders/my returns the user orders', async () => {
    mockFoodOrderService.getCustomerOrders.mockResolvedValue([{ id: 'order-1' }]);
    await request(app.getHttpServer())
      .get('/api/v1/food/orders/my')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockFoodOrderService.getCustomerOrders).toHaveBeenCalledWith('user-1');
  });

  it('PATCH .../orders/:orderId/status forwards a reject reason', async () => {
    mockFoodOrderService.updateFoodOrderStatus.mockResolvedValue({ id: 'order-1', status: 'CANCELLED' });
    await request(app.getHttpServer())
      .patch('/api/v1/food/restaurants/me/orders/order-1/status')
      .set('Authorization', 'Bearer valid-token')
      .send({ status: 'CANCELLED', reason: 'Out of ingredients' })
      .expect(200);
    expect(mockFoodOrderService.updateFoodOrderStatus).toHaveBeenCalledWith('user-1', 'order-1', {
      status: 'CANCELLED',
      reason: 'Out of ingredients',
    });
  });

  it('GET /api/v1/food/restaurants/me/orders/history returns paginated history', async () => {
    mockRestaurantService.getRestaurantByUserId.mockResolvedValue({ id: 'rest-1' });
    mockFoodOrderService.getRestaurantOrderHistory.mockResolvedValue({ data: [], meta: { page: 1, limit: 20, total: 0, pages: 0 } });
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/orders/history?page=1&limit=20')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockFoodOrderService.getRestaurantOrderHistory).toHaveBeenCalledWith('rest-1', { page: 1, limit: 20, from: undefined, to: undefined });
  });

  it('POST /api/v1/food/restaurants/me/pause pauses orders', async () => {
    mockRestaurantService.pauseOrders.mockResolvedValue({ id: 'rest-1', paused_until: new Date().toISOString() });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/pause')
      .set('Authorization', 'Bearer valid-token')
      .send({ minutes: 30 })
      .expect(201);
    expect(mockRestaurantService.pauseOrders).toHaveBeenCalledWith('user-1', 30);
  });

  it('POST /api/v1/food/restaurants/me/resume resumes orders', async () => {
    mockRestaurantService.resumeOrders.mockResolvedValue({ id: 'rest-1', paused_until: null });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/resume')
      .set('Authorization', 'Bearer valid-token')
      .expect(201);
    expect(mockRestaurantService.resumeOrders).toHaveBeenCalledWith('user-1');
  });

  // ── Analytics ──────────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants/me/analytics/summary returns today summary', async () => {
    mockAnalyticsService.getTodaySummary.mockResolvedValue({ total_orders: 5 });
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/analytics/summary')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockAnalyticsService.getTodaySummary).toHaveBeenCalledWith('user-1');
  });

  it('GET /api/v1/food/restaurants/me/analytics/trends forwards days param', async () => {
    mockAnalyticsService.getTrends.mockResolvedValue({ period_days: 30 });
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/analytics/trends?days=30')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockAnalyticsService.getTrends).toHaveBeenCalledWith('user-1', 30);
  });

  it('GET /api/v1/food/restaurants/me/analytics/top-items returns top items', async () => {
    mockAnalyticsService.getTopItems.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/analytics/top-items')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockAnalyticsService.getTopItems).toHaveBeenCalledWith('user-1', 10);
  });

  // ── Promos ─────────────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants/me/promos returns promos', async () => {
    mockPromoService.getPromos.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/promos')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockPromoService.getPromos).toHaveBeenCalledWith('user-1');
  });

  it('POST /api/v1/food/restaurants/me/promos creates a promo', async () => {
    mockPromoService.createPromo.mockResolvedValue({ id: 'promo-1', code: 'WELCOME20' });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/promos')
      .set('Authorization', 'Bearer valid-token')
      .send({ code: 'WELCOME20', discount_type: 'PERCENT', discount_value: 20 })
      .expect(201);
    expect(mockPromoService.createPromo).toHaveBeenCalledWith('user-1', {
      code: 'WELCOME20',
      discount_type: 'PERCENT',
      discount_value: 20,
    });
  });

  it('POST /api/v1/food/restaurants/me/promos rejects invalid discount_type', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/promos')
      .set('Authorization', 'Bearer valid-token')
      .send({ code: 'X', discount_type: 'BOGO', discount_value: 10 })
      .expect(400);
  });

  it('DELETE /api/v1/food/restaurants/me/promos/:promoId deletes a promo', async () => {
    mockPromoService.deletePromo.mockResolvedValue({ id: 'promo-1' });
    await request(app.getHttpServer())
      .delete('/api/v1/food/restaurants/me/promos/promo-1')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockPromoService.deletePromo).toHaveBeenCalledWith('user-1', 'promo-1');
  });

  // ── Announcements ──────────────────────────────────────────────────────

  it('GET /api/v1/food/restaurants/me/announcements returns announcements', async () => {
    mockAnnouncementService.getAnnouncements.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/announcements')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockAnnouncementService.getAnnouncements).toHaveBeenCalledWith('user-1');
  });

  it('POST /api/v1/food/restaurants/me/announcements creates an announcement', async () => {
    mockAnnouncementService.createAnnouncement.mockResolvedValue({ id: 'ann-1', title: 'Delay' });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/announcements')
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'Delay' })
      .expect(201);
    expect(mockAnnouncementService.createAnnouncement).toHaveBeenCalledWith('user-1', { title: 'Delay' });
  });

  it('POST /api/v1/food/restaurants/me/announcements rejects empty title', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/announcements')
      .set('Authorization', 'Bearer valid-token')
      .send({})
      .expect(400);
  });
});
