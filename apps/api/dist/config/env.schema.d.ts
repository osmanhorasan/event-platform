import { z } from 'zod';
export declare const envSchema: z.ZodObject<{
    DATABASE_URL: z.ZodURL;
    REDIS_URL: z.ZodURL;
    JWT_ACCESS_SECRET: z.ZodString;
    JWT_REFRESH_SECRET: z.ZodString;
    APP_URL: z.ZodURL;
}, z.core.$strip>;
export type Env = z.infer<typeof envSchema>;
