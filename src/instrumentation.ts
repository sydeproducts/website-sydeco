export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    const { initRedis } = await import('@/lib/redis');
    initRedis();

    const { getInvalidEnvKeys } = await import('@/lib/env-schema');
    const missingKeys = getInvalidEnvKeys(process.env);
    if (missingKeys.length > 0) {
      console.warn(
        '[env] incomplete server configuration; auth/commerce routes will reject requests until set:',
        missingKeys.join(', '),
      );
    }

    // Order event LISTEN/NOTIFY connects lazily in subscribeOrder() so serverless
    // marketing/health cold starts do not open idle direct PostgreSQL connections.
    const { closeOrderEventConnections } = await import('@/lib/order-events');
    const closeConnections = () => {
      void closeOrderEventConnections().finally(() => process.exit(0));
    };
    process.once('SIGTERM', closeConnections);
    process.once('SIGINT', closeConnections);
  }
}
