export const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  ORGANIZER: 'ORGANIZER',
  ADMIN: 'ADMIN',
} as const;

export const EVENT_STATUSES = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
} as const;

export const ORDER_STATUSES = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const COUPON_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED',
} as const;

export const PLUGIN_TYPES = {
  PAYMENT: 'PAYMENT',
  SEATMAP: 'SEATMAP',
  SMS: 'SMS',
  EMAIL: 'EMAIL',
  EVENT_TYPE: 'EVENT_TYPE',
} as const;

export const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: 'Müşteri',
  ORGANIZER: 'Organizatör',
  ADMIN: 'Admin',
};

export const EVENT_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Taslak',
  PUBLISHED: 'Yayında',
  CANCELLED: 'İptal',
  COMPLETED: 'Tamamlandı',
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Beklemede',
  CONFIRMED: 'Onaylandı',
  CANCELLED: 'İptal',
  REFUNDED: 'İade',
};

export const COUPON_TYPE_LABELS: Record<string, string> = {
  PERCENTAGE: 'Yüzde',
  FIXED: 'Sabit Tutar',
};

export const PLUGIN_TYPE_LABELS: Record<string, string> = {
  PAYMENT: 'Ödeme',
  SEATMAP: 'Koltuk Haritası',
  SMS: 'SMS',
  EMAIL: 'E-posta',
  EVENT_TYPE: 'Etkinlik Türü',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  REFUNDED: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

export const EVENT_STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-800',
  PUBLISHED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-blue-100 text-blue-800',
};

export const CURRENCIES = {
  TRY: { symbol: '₺', name: 'Türk Lirası' },
  USD: { symbol: '$', name: 'ABD Doları' },
  EUR: { symbol: '€', name: 'Euro' },
} as const;

export const DEFAULT_CURRENCY = 'TRY';

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const API_PREFIX = '/api/v1';

export const FRONTEND_URLS = {
  CLIENT: process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000',
  DASHBOARD: process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3001',
  ADMIN: process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3002',
} as const;
