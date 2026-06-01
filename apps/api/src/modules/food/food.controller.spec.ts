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
  };
  const mockMenuService = {
    addMenuItem: jest.fn(),
    updateMenuItem: jest.fn(),
    getRestaurantMenu: jest.fn(),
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
    expect(mockRestaurantService.getDistrictRestaurants).toHaveBeenCalledWith('yaba-lagos', undefined);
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
});
