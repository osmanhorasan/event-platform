"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.envSchema = void 0;
const zod_1 = require("zod");
exports.envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.url(),
    REDIS_URL: zod_1.z.url(),
    JWT_ACCESS_SECRET: zod_1.z.string().min(10),
    JWT_REFRESH_SECRET: zod_1.z.string().min(10),
    APP_URL: zod_1.z.url(),
    SMTP_HOST: zod_1.z.string().optional(),
    SMTP_PORT: zod_1.z.coerce.number().default(587),
    SMTP_USER: zod_1.z.string().optional(),
    SMTP_PASS: zod_1.z.string().optional(),
    SMTP_FROM: zod_1.z.string().optional(),
    EMAIL_FROM_NAME: zod_1.z.string().default('Event Platform'),
    EMAIL_FROM_ADDRESS: zod_1.z.string().email().optional(),
});
//# sourceMappingURL=env.schema.js.map