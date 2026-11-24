/**
 * In-process order event bus.
 *
 * The payment webhook publishes an update; the SSE endpoint subscribes and
 * pushes it to the browser instantly — no polling delay.
 *
 * NOTE: This is per-process. On multi-instance / serverless deployments the
 * SSE endpoint also polls the database as a fallback, so correctness is never
 * dependent on the event bus. For true cross-instance fan-out, swap this for
 * Redis Pub/Sub or Postgres LISTEN/NOTIFY.
 */

type OrderListener = (status: string) => void;

interface OrderEventBus {
  listeners: Map<string, Set<OrderListener>>;
}

const globalForEvents = globalThis as unknown as {
  __orderEventBus?: OrderEventBus;
};

const bus: OrderEventBus =
  globalForEvents.__orderEventBus ?? { listeners: new Map() };

if (!globalForEvents.__orderEventBus) {
  globalForEvents.__orderEventBus = bus;
}

export function publishOrderUpdate(orderId: string, status: string): void {
  const set = bus.listeners.get(orderId);
  if (!set) return;
  for (const listener of set) {
    try {
      listener(status);
    } catch (error) {
      console.error('[order-events] listener failed:', error);
    }
  }
}

export function subscribeOrder(
  orderId: string,
  listener: OrderListener
): () => void {
  let set = bus.listeners.get(orderId);
  if (!set) {
    set = new Set();
    bus.listeners.set(orderId, set);
  }
  set.add(listener);

  return () => {
    const current = bus.listeners.get(orderId);
    if (!current) return;
    current.delete(listener);
    if (current.size === 0) bus.listeners.delete(orderId);
  };
}
