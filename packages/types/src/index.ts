export type UserRole = 'CUSTOMER' | 'ORGANIZER' | 'ADMIN';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'REFUNDED';

export type CouponType = 'PERCENTAGE' | 'FIXED';

export type PluginType = 'PAYMENT' | 'SEATMAP' | 'SMS' | 'EMAIL' | 'EVENT_TYPE';

export interface User {
  id: string;
  email: string;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  isActive: boolean;
  _count?: { events: number };
  createdAt: string;
  updatedAt: string;
}

export interface Venue {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  capacity?: number | null;
  mapConfig?: Record<string, unknown> | null;
  _count?: { events: number };
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  date: string;
  dateEnd?: string | null;
  doorsOpen?: string | null;
  status: EventStatus;
  isFeatured: boolean;
  maxPerOrder: number;
  organizerId: string;
  categoryId: string;
  venueId?: string | null;
  category?: Category;
  venue?: Venue;
  organizer?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  ticketTypes?: TicketType[];
  _count?: { orders: number };
  createdAt: string;
  updatedAt: string;
}

export interface TicketType {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  quantity: number;
  sold: number;
  minPerOrder: number;
  maxPerOrder: number;
  isActive: boolean;
  eventId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  paymentId?: string | null;
  paymentMethod?: string | null;
  couponId?: string | null;
  notes?: string | null;
  userId: string;
  eventId: string;
  event?: Event;
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  items?: OrderItem[];
  coupon?: { code: string; type: CouponType; value: number } | null;
  paidAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  orderId: string;
  ticketTypeId: string;
  ticketType?: Pick<TicketType, 'id' | 'name'>;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  maxUses?: number | null;
  usedCount: number;
  minAmount?: number | null;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  eventId?: string | null;
  userId?: string | null;
  event?: Pick<Event, 'id' | 'title'> | null;
  _count?: { orders: number };
  createdAt: string;
  updatedAt: string;
}

export interface Plugin {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  version: string;
  type: PluginType;
  isActive: boolean;
  config?: Record<string, unknown> | null;
  settings?: PluginSetting[];
  createdAt: string;
  updatedAt: string;
}

export interface PluginSetting {
  id: string;
  key: string;
  value: string;
  isSecret: boolean;
  pluginId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { message: string; statusCode?: number };
  timestamp: string;
}
