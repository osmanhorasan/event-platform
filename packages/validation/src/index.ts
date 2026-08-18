import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Geçersiz e-posta adresi'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
});

export const registerSchema = z.object({
  email: z.string().email('Geçersiz e-posta adresi'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
  firstName: z.string().min(2, 'Ad en az 2 karakter olmalı').max(50),
  lastName: z.string().min(2, 'Soyad en az 2 karakter olmalı').max(50),
});

export const createEventSchema = z.object({
  title: z.string().min(3).max(100),
  slug: z.string().min(3).max(100),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  date: z.string().datetime(),
  dateEnd: z.string().datetime().optional(),
  doorsOpen: z.string().datetime().optional(),
  categoryId: z.string().min(1),
  venueId: z.string().optional(),
  maxPerOrder: z.number().min(1).default(10),
});

export const createOrderSchema = z.object({
  eventId: z.string().min(1),
  couponCode: z.string().optional(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      ticketTypeId: z.string().min(1),
      quantity: z.number().min(1),
    }),
  ).min(1, 'En az bir bilet seçmelisiniz'),
});

export const createCategorySchema = z.object({
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50),
  icon: z.string().max(10).optional(),
  isActive: z.boolean().default(true),
});

export const createVenueSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().max(200).optional(),
  city: z.string().max(50).optional(),
  country: z.string().max(50).default('Turkey'),
  capacity: z.number().min(1).optional(),
});

export const createCouponSchema = z.object({
  code: z.string().min(3).max(20).toUpperCase(),
  type: z.enum(['PERCENTAGE', 'FIXED']),
  value: z.number().min(0),
  maxUses: z.number().min(1).optional(),
  minAmount: z.number().min(0).optional(),
  validUntil: z.string().datetime(),
  eventId: z.string().optional(),
  isActive: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateVenueInput = z.infer<typeof createVenueSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
