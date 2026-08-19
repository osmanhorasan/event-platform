// Sentry configuration placeholder
// Production'da @sentry/nestjs kullanilacak
// DSN: process.env.SENTRY_DSN

export const sentryConfig = {
  dsn: process.env.SENTRY_DSN || '',
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  enabled: !!process.env.SENTRY_DSN,
};

// NestJS icin modul ornegi:
//
// import * as Sentry from '@sentry/nestjs';
// import { SentryInterceptor } from '@sentry/nestjs';
//
// Sentry.init(sentryConfig);
//
// @Module({
//   providers: [{ provide: APP_INTERCEPTOR, useClass: SentryInterceptor }],
// })
// export class SentryModule {}
