export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    const { initClientSentry } = await import("./lib/sentry");
    await initClientSentry();
  }
}
