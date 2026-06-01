import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import * as request from 'supertest';
import { FoodController } from './food.controller';
import { RestaurantService } from './restaurant.service';
import { MenuService } from './menu.service';
import { FoodOrderService } from './food-order.service';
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
  };
  const mockFoodOrderService = {
    createFoodOrder: jest.fn(),
    getCustomerOrders: jest.fn(),
    getRestaurantOrders: jest.fn(),
    updateFoodOrderStatus: jest.fn(),
    rateRestaurant: jest.fn(),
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

  it('GET /api/v1/food/restaurants forwards the search term', async () => {
    mockRestaurantService.getDistrictRestaurants.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants?district_id=yaba-lagos&search=jollof')
      .expect(200);
    expect(mockRestaurantService.getDistrictRestaurants).toHaveBeenCalledWith('yaba-lagos', undefined, 'jollof');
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

  it('GET /api/v1/food/restaurants/:id returns a restaurant (public)', async () => {
    mockRestaurantService.getRestaurantById.mockResolvedValue({ id: 'rest-1' });
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/rest-1')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual({ id: 'rest-1' });
      });
  });

  it('POST /api/v1/food/restaurants requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants')
      .send({ name: 'Mama Put', district_id: 'yaba-lagos', address: '1 St' })
      .expect(403);
  });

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
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual([{ id: 'order-1' }]);
      });
  });

  it('GET /api/v1/food/restaurants/me/menu returns the operator menu', async () => {
    mockMenuService.getOwnMenu.mockResolvedValue([{ id: 'mi-1', is_available: false }]);
    await request(app.getHttpServer())
      .get('/api/v1/food/restaurants/me/menu')
      .set('Authorization', 'Bearer valid-token')
      .expect(200)
      .expect((res) => {
        expect(res.body).toEqual([{ id: 'mi-1', is_available: false }]);
      });
    expect(mockMenuService.getOwnMenu).toHaveBeenCalledWith('user-1');
  });

  it('DELETE /api/v1/food/restaurants/me/menu/:itemId soft-deletes an item', async () => {
    mockMenuService.deleteMenuItem.mockResolvedValue({ id: 'mi-1' });
    await request(app.getHttpServer())
      .delete('/api/v1/food/restaurants/me/menu/mi-1')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);
    expect(mockMenuService.deleteMenuItem).toHaveBeenCalledWith('user-1', 'mi-1');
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

  it('POST /api/v1/food/restaurants/me/pause rejects an out-of-range duration', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/pause')
      .set('Authorization', 'Bearer valid-token')
      .send({ minutes: 9999 })
      .expect(400);
  });

  it('POST /api/v1/food/restaurants/me/resume resumes orders', async () => {
    mockRestaurantService.resumeOrders.mockResolvedValue({ id: 'rest-1', paused_until: null });
    await request(app.getHttpServer())
      .post('/api/v1/food/restaurants/me/resume')
      .set('Authorization', 'Bearer valid-token')
      .expect(201);
    expect(mockRestaurantService.resumeOrders).toHaveBeenCalledWith('user-1');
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
});
