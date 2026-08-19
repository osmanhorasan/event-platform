// Sentry configuration placeholder for Next.js
// Production'da @sentry/nextjs kullanilacak
// DSN: process.env.NEXT_PUBLIC_SENTRY_DSN

export const clientSentryConfig = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || '',
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,
};

// Next.js icin next.config.ts'e eklenecek:
//
// const { withSentryConfig } = require('@sentry/nextjs');
// module.exports = withSentryConfig(nextConfig, { silent: true });
//
// sentry.client.config.ts dosyasinda:
// import * as Sentry from '@sentry/nextjs';
// Sentry.init(clientSentryConfig);
