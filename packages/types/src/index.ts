export interface User {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  districtId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: 'NGN';
  createdAt: Date;
  updatedAt: Date;
}

export type TransactionType = 'credit' | 'debit';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'reversed';

export interface Transaction {
  id: string;
  walletId: string;
  userId: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  reference: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export type FeedEventType =
  | 'order.placed'
  | 'order.delivered'
  | 'listing.created'
  | 'event.published'
  | 'payment.completed';

export interface FeedEvent {
  id: string;
  type: FeedEventType;
  actorId: string;
  districtId: string;
  payload: Record<string, unknown>;
  createdAt: Date;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'in_transit' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  merchantId: string;
  riderId?: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export type ListingCategory = 'commerce' | 'food' | 'health' | 'housing';

export interface Listing {
  id: string;
  merchantId: string;
  category: ListingCategory;
  title: string;
  description: string;
  price?: number;
  imageUrls: string[];
  districtId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface District {
  id: string;
  name: string;
  slug: string;
  state: string;
  country: 'NG';
  centroidLat: number;
  centroidLng: number;
  isLaunchDistrict: boolean;
}
