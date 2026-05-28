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

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface SendOtpResponse {
  message: string;
}

export interface VerifyOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    phone: string;
    role: string;
    name?: string;
  };
}

export const authApi = {
  sendOtp: (phone: string) =>
    apiClient.post<SendOtpResponse>('/auth/send-otp', { phone }).then((r) => r.data),
  verifyOtp: (phone: string, otp: string) =>
    apiClient.post<VerifyOtpResponse>('/auth/verify-otp', { phone, otp }).then((r) => r.data),
};

// ─── Feed ─────────────────────────────────────────────────────────────────────

export interface FeedEvent {
  id: string;
  type: string;
  title: string;
  body: string;
  districtId: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export const feedApi = {
  getEvents: (districtId?: string) =>
    apiClient
      .get<FeedEvent[]>('/feed', { params: { districtId: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID } })
      .then((r) => r.data),
};

// ─── Food ─────────────────────────────────────────────────────────────────────

export interface Restaurant {
  id: string;
  name: string;
  cuisine_type: string;
  address: string;
  is_open: boolean;
  avg_rating?: number;
  prep_time_min?: number;
  district_id: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  isAvailable: boolean;
}

export interface FoodOrder {
  id: string;
  status: string;
  total: number;
  items: Array<{ name: string; quantity: number; price: number }>;
  createdAt: string;
}

export const foodApi = {
  getRestaurants: (districtId?: string) =>
    apiClient
      .get<Restaurant[]>('/food/restaurants', { params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID } })
      .then((r) => r.data),
  getRestaurant: (id: string) =>
    apiClient.get<Restaurant>(`/food/restaurants/${id}`).then((r) => r.data),
  getMenu: (restaurantId: string) =>
    apiClient.get<MenuItem[]>(`/food/restaurants/${restaurantId}/menu`).then((r) => r.data),
  placeOrder: (restaurantId: string, items: Array<{ menuItemId: string; quantity: number }>) =>
    apiClient.post<FoodOrder>('/food/orders', { restaurantId, items }).then((r) => r.data),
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
  // legacy aliases kept for backward compat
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
};

// ─── Commerce ─────────────────────────────────────────────────────────────────

export interface Merchant {
  id: string;
  name: string;
  category: string;
  address: string;
  is_open: boolean;
  district_id: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  inStock: boolean;
  merchantId: string;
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
  placeOrder: (merchantId: string, items: Array<{ productId: string; quantity: number }>) =>
    apiClient.post('/commerce/orders', { merchantId, items }).then((r) => r.data),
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
  propertyId: string;
  message: string;
  status: string;
  createdAt: string;
}

export const housingApi = {
  getProperties: (districtId?: string, filters?: { type?: string; minRent?: number; maxRent?: number }) =>
    apiClient
      .get<Property[]>('/housing/properties', {
        params: { district_id: districtId || process.env.NEXT_PUBLIC_DISTRICT_ID, ...filters },
      })
      .then((r) => r.data),
  getProperty: (id: string) =>
    apiClient.get<Property>(`/housing/properties/${id}`).then((r) => r.data),
  sendEnquiry: (propertyId: string, message: string) =>
    apiClient.post<Enquiry>('/housing/enquiries', { propertyId, message }).then((r) => r.data),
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
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sold: number;
  eventId: string;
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
    apiClient.post('/events/tickets', { ticketTypeId }).then((r) => r.data),
  scanTicket: (qrCode: string) =>
    apiClient.post('/events/tickets/scan', { qrCode }).then((r) => r.data),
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

export const paymentsApi = {
  getWallet: () => apiClient.get<Wallet>('/payments/wallet').then((r) => r.data),
  getTransactions: () =>
    apiClient.get<Transaction[]>('/payments/transactions').then((r) => r.data),
  fundWallet: (amount: number, callbackUrl: string) =>
    apiClient.post('/payments/fund', { amount, callbackUrl }).then((r) => r.data),
  transfer: (recipientPhone: string, amount: number) =>
    apiClient.post('/payments/transfer', { recipientPhone, amount }).then((r) => r.data),
};

// ─── Merchant Dashboard ───────────────────────────────────────────────────────

export interface MerchantOrder {
  id: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  status: string;
  createdAt: string;
}

export const merchantApi = {
  getMyOrders: () => apiClient.get<MerchantOrder[]>('/commerce/merchant/orders').then((r) => r.data),
  updateOrderStatus: (orderId: string, status: string) =>
    apiClient.patch(`/commerce/orders/${orderId}/status`, { status }).then((r) => r.data),
  getMyProducts: () => apiClient.get<Product[]>('/commerce/merchant/products').then((r) => r.data),
  createProduct: (data: Partial<Product>) =>
    apiClient.post<Product>('/commerce/products', data).then((r) => r.data),
  toggleStock: (productId: string, inStock: boolean) =>
    apiClient.patch(`/commerce/products/${productId}`, { inStock }).then((r) => r.data),
};

// ─── Delivery ─────────────────────────────────────────────────────────────────

export interface DeliveryJob {
  id: string;
  status: string;
  pickupAddress: string;
  dropoffAddress: string;
  fee: number;
  createdAt: string;
}

export const deliveryApi = {
  getAvailableJobs: () =>
    apiClient.get<DeliveryJob[]>('/delivery/jobs/available').then((r) => r.data),
  acceptJob: (jobId: string) =>
    apiClient.post(`/delivery/jobs/${jobId}/accept`).then((r) => r.data),
  updateJobStatus: (jobId: string, status: string) =>
    apiClient.patch(`/delivery/jobs/${jobId}/status`, { status }).then((r) => r.data),
  setOnlineStatus: (online: boolean) =>
    apiClient.post('/delivery/riders/status', { online }).then((r) => r.data),
  getMyJobs: () => apiClient.get<DeliveryJob[]>('/delivery/jobs/mine').then((r) => r.data),
};
