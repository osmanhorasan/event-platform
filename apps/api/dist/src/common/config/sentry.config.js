"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sentryConfig = void 0;
exports.sentryConfig = {
    dsn: process.env.SENTRY_DSN || '',
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    enabled: !!process.env.SENTRY_DSN,
};
//# sourceMappingURL=sentry.config.js.map