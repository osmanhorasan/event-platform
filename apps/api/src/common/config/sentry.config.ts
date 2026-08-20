import { Logger } from '@nestjs/common';

const logger = new Logger('Sentry');

export const sentryConfig = {
  dsn: process.env.SENTRY_DSN || '',
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  enabled: Boolean(process.env.SENTRY_DSN),
};

export async function initSentry(): Promise<void> {
  if (!sentryConfig.enabled) {
    logger.log('Sentry disabled (no SENTRY_DSN)');
    return;
  }

  try {
    const mod = process.env.SENTRY_NODE_MODULE || '@sentry/node';
    const Sentry = await (Function(`return import(${JSON.stringify(mod)})`)() as Promise<{
      init: (opts: Record<string, unknown>) => void;
    }>);
    Sentry.init({
      dsn: sentryConfig.dsn,
      environment: sentryConfig.environment,
      tracesSampleRate: sentryConfig.tracesSampleRate,
    });
    logger.log('Sentry initialized');
  } catch (error) {
    logger.warn(
      `Sentry DSN set but SDK could not be loaded: ${error instanceof Error ? error.message : error}`,
    );
  }
}
