import { z } from 'zod';
export const envSchema = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  JWT_ACCESS_SECRET: z.string().min(10),
  JWT_REFRESH_SECRET: z.string().min(10),
  APP_URL: z.url(),
});
export type Env = z.infer<typeof envSchema>;
