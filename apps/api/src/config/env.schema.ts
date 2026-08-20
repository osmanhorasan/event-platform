import { z } from 'zod';

export const envSchema = z
  .object({
    DATABASE_URL: z.url(),
    REDIS_URL: z.url(),
    JWT_ACCESS_SECRET: z.string().min(10),
    JWT_REFRESH_SECRET: z.string().min(10),
    APP_URL: z.url(),
    CLIENT_URL: z.url().optional(),
    API_PUBLIC_URL: z.url().optional(),
    PORT: z.coerce.number().default(4000),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    CORS_ORIGINS: z.string().optional(),

    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    SMTP_FROM: z.string().optional(),

    EMAIL_FROM_NAME: z.string().default('Event Platform'),
    EMAIL_FROM_ADDRESS: z.string().email().optional(),

    IYZICO_API_KEY: z.string().optional(),
    IYZICO_SECRET_KEY: z.string().optional(),
    IYZICO_BASE_URL: z.url().optional(),

    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),
    STRIPE_PUBLISHABLE_KEY: z.string().optional(),

    SENTRY_DSN: z.string().optional(),

    PLATFORM_FEE_PERCENT: z.coerce.number().min(0).max(100).default(4),
    PLATFORM_FEE_FIXED: z.coerce.number().min(0).default(2),

    /** Shared parent domain for cross-subdomain SSO cookie, e.g. `.eventplatform.com` */
    COOKIE_DOMAIN: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV !== 'production') {
      return;
    }

    if (!data.CLIENT_URL) {
      ctx.addIssue({ code: 'custom', path: ['CLIENT_URL'], message: 'CLIENT_URL is required in production' });
    }
    if (!data.API_PUBLIC_URL) {
      ctx.addIssue({ code: 'custom', path: ['API_PUBLIC_URL'], message: 'API_PUBLIC_URL is required in production' });
    }
    if (!data.CORS_ORIGINS?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['CORS_ORIGINS'], message: 'CORS_ORIGINS is required in production' });
    }
    if (!data.SMTP_HOST || !data.SMTP_USER || !data.SMTP_PASS) {
      ctx.addIssue({
        code: 'custom',
        path: ['SMTP_HOST'],
        message: 'SMTP_HOST, SMTP_USER and SMTP_PASS are required in production',
      });
    }
    const hasIyzico = Boolean(data.IYZICO_API_KEY && data.IYZICO_SECRET_KEY);
    const hasStripe = Boolean(data.STRIPE_SECRET_KEY);
    if (!hasIyzico && !hasStripe) {
      ctx.addIssue({
        code: 'custom',
        path: ['IYZICO_API_KEY'],
        message: 'At least one payment provider (Iyzico or Stripe) must be configured in production',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;
