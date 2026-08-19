import { describe, it, expect } from 'vitest';

describe('Environment Schema', () => {
  it('should validate required env vars', async () => {
    const { envSchema } = await import('../config/env.schema');

    const validEnv = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
      JWT_ACCESS_SECRET: 'access-secret-10+chars',
      JWT_REFRESH_SECRET: 'refresh-secret-10+chars',
      REDIS_URL: 'redis://localhost:6379',
      APP_URL: 'http://localhost:3000',
    };

    const result = envSchema.safeParse(validEnv);
    expect(result.success).toBe(true);
  });

  it('should reject invalid env vars', async () => {
    const { envSchema } = await import('../config/env.schema');

    const invalidEnv = {};
    const result = envSchema.safeParse(invalidEnv);
    expect(result.success).toBe(false);
  });

  it('should apply defaults for optional fields', async () => {
    const { envSchema } = await import('../config/env.schema');

    const env = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
      JWT_ACCESS_SECRET: 'access-secret-10+chars',
      JWT_REFRESH_SECRET: 'refresh-secret-10+chars',
      REDIS_URL: 'redis://localhost:6379',
      APP_URL: 'http://localhost:3000',
    };

    const result = envSchema.safeParse(env);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.SMTP_PORT).toBe(587);
      expect(result.data.EMAIL_FROM_NAME).toBe('Event Platform');
    }
  });
});
