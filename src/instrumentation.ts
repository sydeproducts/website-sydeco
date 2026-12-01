export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    const { initRedis } = await import('@/lib/redis');
    initRedis();
    const { closeOrderEventConnections, startOrderSubscriber } = await import('@/lib/order-events');
    await startOrderSubscriber();
    const closeConnections = () => {
      void closeOrderEventConnections().finally(() => process.exit(0));
    };
    process.once('SIGTERM', closeConnections);
    process.once('SIGINT', closeConnections);
  }
}
