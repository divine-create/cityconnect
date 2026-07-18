import axios from 'axios';
import { clearTokens, getToken } from './auth';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Public endpoints — a 401 means "not logged in" but should NOT force a redirect.
const PUBLIC_PREFIXES = ['/feed', '/food/restaurants', '/health/clinics', '/commerce/merchants', '/housing/properties', '/events'];

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const url: string = error.config?.url ?? '';
      const isPublic = PUBLIC_PREFIXES.some((p) => url.startsWith(p));
      if (!isPublic) {
        clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/auth';
        }
      }
    }
    return Promise.reject(error);
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface SendOtpResponse { message: string }
export interface VerifyOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: string; phone: string; role: string; name?: string };
}
export interface MeResponse {
  id: string;
  phone: string;
  name: string | null;
  avatar_url: string | null;
  district_id: string | null;
  created_at: string;
}

export interface GoogleLoginResponse {
  access_token: string;
  refresh_token: string;
  user: { id: string; phone: string; name: string | null; district_id: string | null };
}

export const authApi = {
  sendOtp: (phone: string) =>
    apiClient.post<SendOtpResponse>('/auth/send-otp', { phone }).then((r) => r.data),
  verifyOtp: (phone: string, otp: string) =>
    apiClient.post<VerifyOtpResponse>('/auth/verify-otp', { phone, otp }).then((r) => r.data),
  // Verifies the Google ID token server-side and returns a CityConnect session.
  googleLogin: (idToken: string) =>
    apiClient
      .post<GoogleLoginResponse>('/auth/google', { id_token: idToken })
      .then((r) => r.data),
  getMe: () => apiClient.get<MeResponse>('/auth/me').then((r) => r.data),
  updateMe: (name: string) =>
    apiClient.patch<MeResponse>('/auth/me', { name }).then((r) => r.data),
};

// ─── Feed ─────────────────────────────────────────────────────────────────────

export interface FeedEvent {
  id: string;
  type: string;
  title: string;
  body: string;
  districtId: string;
  createdAt: string;
  payload?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// Raw shape the API returns: a paginated envelope of snake_case events.
interface RawFeedEvent {
  id: string;
  type: string;
  title: string;
  body: string;
  district_id: string;
  created_at: string;
  payload?: Record<string, unknown>;
}
interface FeedResponse {
  events: RawFeedEvent[];
  next_cursor: string | null;
  has_more: boolean;
}

function mapFeedEvent(e: RawFeedEvent): FeedEvent {
  return {
    id: e.id,
    type: e.type,
    title: e.title,
    body: e.body,
    districtId: e.district_id,
    createdAt: e.created_at,
    payload: e.payload,
    metadata: e.payload,
  };
}

export const feedApi = {
  getEvents: (districtId?: string): Promise<FeedEvent[]> =>
    apiClient
      .get<FeedResponse | RawFeedEvent[]>('/feed', {
        params: { districtId: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID },
      })
      .then((r) => {
        // Tolerate both the paginated envelope and a bare array.
        const raw = Array.isArray(r.data) ? r.data : r.data?.events ?? [];
        return raw.map(mapFeedEvent);
      }),
};

// ─── Food ─────────────────────────────────────────────────────────────────────

export interface Restaurant {
  id: string;
  name: string;
  cuisine_type: string;
  address: string;
  is_open: boolean;
  paused_until?: string | null;
  avg_rating?: number;
  prep_time_min?: number;
  district_id: string;
  created_at?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  isAvailable: boolean;
  is_available?: boolean;
  is_staff_pick?: boolean;
  is_popular?: boolean;
  image_url?: string;
  sort_order?: number;
}

export interface PlacedFoodOrder {
  id: string;
  status: string;
  total_amount: string | number;
  delivery_fee: string | number;
  delivery_address: string;
  estimated_time: number;
  notes?: string;
  cancel_reason?: string;
  created_at: string;
  items: Array<{
    id: string;
    menu_item_id: string;
    quantity: number;
    unit_price: string | number;
    subtotal: string | number;
    notes?: string;
    menu_item?: { name: string };
  }>;
  restaurant?: Restaurant;
}

export const foodApi = {
  getRestaurants: (opts?: { districtId?: string; search?: string; cuisine?: string }) =>
    apiClient
      .get<Restaurant[]>('/food/restaurants', {
        params: {
          district_id: opts?.districtId || process.env.NEXT_PUBLIC_DISTRICT_ID,
          ...(opts?.search ? { search: opts.search } : {}),
          ...(opts?.cuisine ? { cuisine_type: opts.cuisine } : {}),
        },
      })
      .then((r) => r.data),
  getRestaurant: (id: string) =>
    apiClient.get<Restaurant>(`/food/restaurants/${id}`).then((r) => r.data),
  getMenu: (restaurantId: string) =>
    apiClient.get<MenuItem[]>(`/food/restaurants/${restaurantId}/menu`).then((r) => r.data),
  placeOrder: (
    restaurantId: string,
    items: Array<{ menu_item_id: string; quantity: number; notes?: string }>,
    deliveryAddress: string,
    notes?: string,
  ) =>
    apiClient
      .post<PlacedFoodOrder>('/food/orders', {
        restaurant_id: restaurantId,
        items,
        delivery_address: deliveryAddress,
        ...(notes ? { notes } : {}),
      })
      .then((r) => r.data),
  getMyOrders: () =>
    apiClient.get<PlacedFoodOrder[]>('/food/orders/my').then((r) => r.data),
  getMyOrder: (orderId: string): Promise<PlacedFoodOrder | undefined> =>
    apiClient
      .get<PlacedFoodOrder[]>('/food/orders/my')
      .then((r) => r.data.find((o) => o.id === orderId)),
  // The API's RateRestaurantDto requires order_id in the body as well as the URL.
  rateOrder: (orderId: string, rating: number, deliveryRating?: number, comment?: string) =>
    apiClient
      .post(`/food/orders/${orderId}/rate`, {
        order_id: orderId,
        rating,
        ...(deliveryRating ? { delivery_rating: deliveryRating } : {}),
        ...(comment ? { comment } : {}),
      })
      .then((r) => r.data),
};

// ─── Restaurant Dashboard ─────────────────────────────────────────────────────

export const restaurantApi = {
  getMyOrders: (status?: string) =>
    apiClient
      .get<PlacedFoodOrder[]>('/food/restaurants/me/orders', { params: status ? { status } : undefined })
      .then((r) => r.data),
  updateOrderStatus: (orderId: string, status: string) =>
    apiClient.patch(`/food/restaurants/me/orders/${orderId}/status`, { status }).then((r) => r.data),
  rejectOrder: (orderId: string, reason: string) =>
    apiClient
      .patch(`/food/restaurants/me/orders/${orderId}/status`, { status: 'CANCELLED', reason })
      .then((r) => r.data),
  getMyMenu: () => apiClient.get<MenuItem[]>('/food/restaurants/me/menu').then((r) => r.data),
  addMenuItem: (data: { name: string; price: number; category: string; description?: string; image_url?: string }) =>
    apiClient.post<MenuItem>('/food/restaurants/me/menu', data).then((r) => r.data),
  updateMenuItem: (
    itemId: string,
    data: Partial<{ name: string; price: number; category: string; description: string; image_url: string; is_available: boolean; is_staff_pick: boolean }>,
  ) => apiClient.patch<MenuItem>(`/food/restaurants/me/menu/${itemId}`, data).then((r) => r.data),
  reorderMenu: (ids: string[]) =>
    apiClient.patch('/food/restaurants/me/menu/reorder', { ids }).then((r) => r.data),
  toggleMenuItem: (itemId: string, is_available: boolean) =>
    apiClient.patch(`/food/restaurants/me/menu/${itemId}`, { is_available }).then((r) => r.data),
  deleteMenuItem: (itemId: string) =>
    apiClient.delete(`/food/restaurants/me/menu/${itemId}`).then((r) => r.data),
  updateRestaurant: (data: Partial<{ is_open: boolean; prep_time_min: number; name: string; address: string; cuisine_type: string }>) =>
    apiClient.patch<Restaurant>('/food/restaurants/me', data).then((r) => r.data),
  pauseOrders: (minutes: number) =>
    apiClient.post<Restaurant>('/food/restaurants/me/pause', { minutes }).then((r) => r.data),
  resumeOrders: () =>
    apiClient.post<Restaurant>('/food/restaurants/me/resume').then((r) => r.data),
  registerRestaurant: (data: {
    name: string;
    cuisine_type: string;
    address: string;
    district_id: string;
    prep_time_min?: number;
  }) => apiClient.post('/food/restaurants', data).then((r) => r.data),
  getMyRestaurant: () =>
    apiClient.get<Restaurant>('/food/restaurants/me').then((r) => r.data),
};

// ─── Health ───────────────────────────────────────────────────────────────────

export interface Clinic {
  id: string;
  name: string;
  type: string;
  address: string;
  is_open: boolean;
  district_id: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  clinicId: string;
}

export interface Slot {
  id: string;
  doctor_id: string;
  start_time: string;
  end_time: string;
  is_booked: boolean;
  startTime?: string;
  endTime?: string;
  isBooked?: boolean;
}

export interface Appointment {
  id: string;
  slotId: string;
  status: string;
  patientId: string;
  createdAt: string;
}

export const healthApi = {
  getClinics: (districtId?: string) =>
    apiClient
      .get<Clinic[]>('/health/clinics', { params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID } })
      .then((r) => r.data),
  getClinic: (id: string) =>
    apiClient.get<Clinic>(`/health/clinics/${id}`).then((r) => r.data),
  getDoctors: (clinicId: string) =>
    apiClient.get<Doctor[]>(`/health/clinics/${clinicId}/doctors`).then((r) => r.data),
  getSlots: (clinicId: string, date?: string) =>
    apiClient
      .get<Slot[]>(`/health/clinics/${clinicId}/slots`, { params: { date } })
      .then((r) => r.data),
  bookAppointment: (slotId: string, notes?: string) =>
    apiClient.post<Appointment>('/health/appointments', { slotId, notes }).then((r) => r.data),
  getMyAppointments: () =>
    apiClient.get<Appointment[]>('/health/appointments/my').then((r) => r.data),
  registerClinic: (data: { name: string; type?: string; address: string; district_id: string }) =>
    apiClient.post<Clinic>('/health/clinics', data).then((r) => r.data),
  getMyClinic: () => apiClient.get<Clinic>('/health/clinics/me').then((r) => r.data),
};

// ─── Commerce ─────────────────────────────────────────────────────────────────

export interface Merchant {
  id: string;
  name: string;
  category: string;
  address: string;
  is_open: boolean;
  district_id: string;
  lat?: number;
  lng?: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  inStock: boolean;
  in_stock?: boolean;
  merchantId: string;
}

export interface CommerceOrder {
  id: string;
  status: string;
  total_amount: string | number;
  delivery_address?: string;
  created_at: string;
  items: Array<{
    id: string;
    product_id: string;
    quantity: number;
    unit_price: string | number;
    subtotal: string | number;
    product?: { name: string };
  }>;
  merchant?: Merchant;
}

export const commerceApi = {
  getMerchants: (districtId?: string) =>
    apiClient
      .get<Merchant[]>('/commerce/merchants', { params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID } })
      .then((r) => r.data),
  getMerchant: (id: string) =>
    apiClient.get<Merchant>(`/commerce/merchants/${id}`).then((r) => r.data),
  getProducts: (merchantId: string) =>
    apiClient.get<Product[]>(`/commerce/merchants/${merchantId}/products`).then((r) => r.data),
  placeOrder: (
    merchantId: string,
    items: Array<{ product_id: string; quantity: number }>,
    deliveryAddress: string,
  ) =>
    apiClient
      .post<CommerceOrder>('/commerce/orders', {
        merchant_id: merchantId,
        items,
        delivery_address: deliveryAddress,
      })
      .then((r) => r.data),
  getMyOrders: () =>
    apiClient.get<CommerceOrder[]>('/commerce/orders/my').then((r) => r.data),
};

// ─── Merchant Dashboard ───────────────────────────────────────────────────────

export const merchantApi = {
  getMyOrders: (status?: string) =>
    apiClient
      .get<CommerceOrder[]>('/commerce/merchants/me/orders', { params: status ? { status } : undefined })
      .then((r) => r.data),
  updateOrderStatus: (orderId: string, status: string) =>
    apiClient.patch(`/commerce/merchants/me/orders/${orderId}/status`, { status }).then((r) => r.data),
  getMyProducts: () =>
    apiClient.get<Product[]>('/commerce/merchants/me/products').then((r) => r.data),
  addProduct: (data: { name: string; price: number; category: string; description?: string }) =>
    apiClient.post<Product>('/commerce/merchants/me/products', data).then((r) => r.data),
  toggleStock: (productId: string, in_stock: boolean) =>
    apiClient.patch(`/commerce/merchants/me/products/${productId}`, { in_stock }).then((r) => r.data),
  getMyMerchant: () =>
    apiClient.get<Merchant>('/commerce/merchants/me').then((r) => r.data),
  registerMerchant: (data: { name: string; category: string; address: string; district_id: string }) =>
    apiClient.post<Merchant>('/commerce/merchants', data).then((r) => r.data),
};

// ─── Housing ──────────────────────────────────────────────────────────────────

export interface Property {
  id: string;
  title: string;
  type: string;
  rooms: number;
  bathrooms?: number;
  rent_amount: string | number;
  address: string;
  amenities: string[];
  district_id: string;
  landlord_id: string;
}

export interface Enquiry {
  id: string;
  property_id: string;
  tenant_id: string;
  status: string;
  created_at: string;
}

export interface EnquiryMessage {
  id: string;
  enquiry_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface EnquiryWithContext extends Enquiry {
  property?: Property;
  messages?: EnquiryMessage[];
}

export const housingApi = {
  getProperties: (districtId?: string, filters?: { type?: string }) =>
    apiClient
      .get<Property[]>('/housing/properties', {
        params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID, ...filters },
      })
      .then((r) => r.data),
  getProperty: (id: string) =>
    apiClient.get<Property>(`/housing/properties/${id}`).then((r) => r.data),
  getMyProperties: () =>
    apiClient.get<Property[]>('/housing/properties/mine').then((r) => r.data),
  createProperty: (data: {
    title: string;
    type: string;
    rooms: number;
    bathrooms?: number;
    rent_amount: number;
    address: string;
    district_id: string;
    amenities?: string[];
  }) => apiClient.post<Property>('/housing/properties', data).then((r) => r.data),
  updateProperty: (id: string, data: Partial<Property>) =>
    apiClient.patch<Property>(`/housing/properties/${id}`, data).then((r) => r.data),
  sendEnquiry: (propertyId: string, message: string) =>
    apiClient
      .post<Enquiry>('/housing/enquiries', { property_id: propertyId, message })
      .then((r) => r.data),
  getMyEnquiries: () =>
    apiClient.get<EnquiryWithContext[]>('/housing/enquiries/mine').then((r) => r.data),
  getLandlordEnquiries: () =>
    apiClient.get<EnquiryWithContext[]>('/housing/enquiries/received').then((r) => r.data),
  getEnquiryMessages: (enquiryId: string) =>
    apiClient.get<EnquiryMessage[]>(`/housing/enquiries/${enquiryId}/messages`).then((r) => r.data),
  sendMessage: (enquiryId: string, body: string) =>
    apiClient
      .post<EnquiryMessage>(`/housing/enquiries/${enquiryId}/messages`, { body })
      .then((r) => r.data),
  registerLandlord: (data: { business_name?: string }) =>
    apiClient.post('/housing/landlords', data).then((r) => r.data),
  getMyLandlord: () => apiClient.get('/housing/landlords/me').then((r) => r.data),
};

// ─── Events ───────────────────────────────────────────────────────────────────

export interface Event {
  id: string;
  title: string;
  description?: string;
  category: string;
  starts_at: string;
  ends_at?: string;
  address: string;
  district_id: string;
  organiser_id: string;
  is_published?: boolean;
  is_free?: boolean;
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sold: number;
  event_id?: string;
  event?: Event;
}

export interface Ticket {
  id: string;
  ticket_type_id: string;
  buyer_id: string;
  qr_code: string;
  status: string;
  created_at: string;
  ticket_type?: TicketType & { event?: Event };
}

export const eventsApi = {
  getEvents: (districtId?: string, category?: string) =>
    apiClient
      .get<Event[]>('/events', {
        params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID, category },
      })
      .then((r) => r.data),
  getEvent: (id: string) => apiClient.get<Event>(`/events/${id}`).then((r) => r.data),
  getTicketTypes: (eventId: string) =>
    apiClient.get<TicketType[]>(`/events/${eventId}/ticket-types`).then((r) => r.data),
  purchaseTicket: (ticketTypeId: string) =>
    apiClient.post<Ticket>('/events/tickets/purchase', { ticket_type_id: ticketTypeId }).then((r) => r.data),
  getMyTickets: () =>
    apiClient.get<Ticket[]>('/events/tickets/mine').then((r) => r.data),
  scanTicket: (qrCode: string) =>
    apiClient.post('/events/tickets/scan', { qr_code: qrCode }).then((r) => r.data),
  // Organiser
  getMyEvents: () =>
    apiClient.get<Event[]>('/events/mine').then((r) => r.data),
  createEvent: (data: {
    title: string;
    description?: string;
    category: string;
    address: string;
    district_id: string;
    starts_at: string;
    ends_at?: string;
  }) => apiClient.post<Event>('/events/create', data).then((r) => r.data),
  addTicketType: (eventId: string, data: { name: string; price: number; quantity: number }) =>
    apiClient.post<TicketType>(`/events/${eventId}/ticket-types`, data).then((r) => r.data),
  publishEvent: (eventId: string) =>
    apiClient.post(`/events/${eventId}/publish`).then((r) => r.data),
  getEventAttendees: (eventId: string) =>
    apiClient.get<Ticket[]>(`/events/${eventId}/attendees`).then((r) => r.data),
  registerOrganiser: (data: { name: string; bio?: string }) =>
    apiClient.post('/events/organisers', data).then((r) => r.data),
  getMyOrganiser: () => apiClient.get('/events/organisers/me').then((r) => r.data),
};

// ─── Payments ─────────────────────────────────────────────────────────────────

export interface Wallet {
  id: string;
  balance: number;
  userId: string;
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
}

export interface FundWalletResponse {
  authorization_url: string;
  reference: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  amount: number;
  message?: string;
}

// Raw API shapes (snake_case; Decimal serialises as string).
interface RawWallet {
  id: string;
  user_id: string;
  balance: string | number;
}
interface RawTransaction {
  id: string;
  type: string;
  amount: string | number;
  description: string;
  created_at: string;
}
interface TransactionsResponse {
  data: RawTransaction[];
  total: number;
  page: number;
  limit: number;
}

export const paymentsApi = {
  getWallet: (): Promise<Wallet> =>
    apiClient.get<RawWallet>('/payments/wallet').then((r) => ({
      id: r.data.id,
      balance: Number(r.data.balance),
      userId: r.data.user_id,
    })),
  getTransactions: (): Promise<Transaction[]> =>
    apiClient
      .get<TransactionsResponse | RawTransaction[]>('/payments/transactions')
      .then((r) => {
        // Tolerate both the paginated envelope and a bare array.
        const raw = Array.isArray(r.data) ? r.data : r.data?.data ?? [];
        return raw.map((t) => ({
          id: t.id,
          type: t.type,
          amount: Number(t.amount),
          description: t.description,
          createdAt: t.created_at,
        }));
      }),
  fundWallet: (amount: number, callbackUrl: string) =>
    apiClient.post<FundWalletResponse>('/payments/fund', { amount, callbackUrl }).then((r) => r.data),
  verifyPayment: (reference: string) =>
    apiClient.post<VerifyPaymentResponse>('/payments/verify', { reference }).then((r) => r.data),
  transfer: (recipientPhone: string, amount: number) =>
    apiClient.post('/payments/transfer', { recipientPhone, amount }).then((r) => r.data),
};

// ─── Delivery ─────────────────────────────────────────────────────────────────

export interface DeliveryJob {
  id: string;
  status: string;
  source_module: string;
  source_order_id: string;
  pickup_address: string;
  dropoff_address: string;
  fee: number | string;
  rider_id?: string;
  created_at: string;
  rider?: { id: string; user_id: string };
}

export const deliveryApi = {
  getPendingJobs: () =>
    apiClient.get<DeliveryJob[]>('/delivery/jobs/pending').then((r) => r.data),
  acceptJob: (jobId: string) =>
    apiClient.post(`/delivery/jobs/${jobId}/accept`).then((r) => r.data),
  updateJobStatus: (jobId: string, status: string) =>
    apiClient.patch(`/delivery/jobs/${jobId}/status`, { status }).then((r) => r.data),
  setOnlineStatus: (is_online: boolean) =>
    apiClient.patch('/delivery/riders/me/status', { is_online }).then((r) => r.data),
  getMyJobs: () => apiClient.get<DeliveryJob[]>('/delivery/jobs/mine').then((r) => r.data),
  getCustomerJobs: () => apiClient.get<DeliveryJob[]>('/delivery/jobs/customer').then((r) => r.data),
  getJobById: (jobId: string) => apiClient.get<DeliveryJob>(`/delivery/jobs/${jobId}`).then((r) => r.data),
  registerRider: (data: { name: string; phone: string; vehicle_type?: string; district_id: string }) =>
    apiClient.post('/delivery/riders/register', data).then((r) => r.data),
  getMyRider: () => apiClient.get('/delivery/riders/me').then((r) => r.data),
};
