export const clientSentryConfig = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || "",
  environment: process.env.NODE_ENV || "development",
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
};

/** Call from instrumentation.ts when DSN is set. Install `@sentry/nextjs` for full SDK. */
export async function initClientSentry(): Promise<void> {
  if (!clientSentryConfig.enabled) return;

  const mod = process.env.SENTRY_NEXT_MODULE || "@sentry/nextjs";
  try {
    // Dynamic load keeps apps buildable without the package until DSN is wired in prod.
    const Sentry = await (Function(`return import(${JSON.stringify(mod)})`)() as Promise<{
      init: (opts: Record<string, unknown>) => void;
    }>);
    Sentry.init({
      dsn: clientSentryConfig.dsn,
      environment: clientSentryConfig.environment,
      tracesSampleRate: clientSentryConfig.tracesSampleRate,
    });
  } catch {
    console.warn(
      `[sentry] DSN present but ${mod} could not be loaded — add dependency to enable reporting`,
    );
  }
}
