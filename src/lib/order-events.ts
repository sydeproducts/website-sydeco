import 'server-only';
import { randomUUID } from 'crypto';
import { Client, Pool } from 'pg';

/**
 * Order event delivery combines a process-local bus with PostgreSQL
 * LISTEN/NOTIFY for cross-instance fan-out. SSE keeps its database recheck as
 * a last-resort consistency path when direct PostgreSQL access is unavailable.
 *
 * Configure DIRECT_URL with a direct/session PostgreSQL connection. Do not use
 * a transaction-mode pooler for LISTEN/NOTIFY because it needs session state.
 */
type OrderListener = (status: string) => void;
interface OrderEventBus { listeners: Map<string, Set<OrderListener>> }
interface OrderUpdateMessage { orderId: string; status: string; instanceId?: string }

const CHANNEL = 'sydeco_order_updates';
const INSTANCE_ID = randomUUID();
const globalForEvents = globalThis as unknown as {
  __orderEventBus?: OrderEventBus;
  __orderNotificationPool?: Pool;
  __orderNotificationClient?: Client;
  __orderSubscriberPromise?: Promise<void>;
  __orderNoDirectUrlWarning?: boolean;
};

const bus = globalForEvents.__orderEventBus ?? { listeners: new Map<string, Set<OrderListener>>() };
globalForEvents.__orderEventBus = bus;

function publishLocally(orderId: string, status: string) {
  for (const listener of bus.listeners.get(orderId) ?? []) {
    try { listener(status); }
    catch (error) { console.error('[order-events] listener failed:', error); }
  }
}

function notificationPool(): Pool | null {
  const connectionString = process.env.DIRECT_URL;
  if (!connectionString) {
    if (!globalForEvents.__orderNoDirectUrlWarning) {
      console.warn('[order-events] DIRECT_URL is not configured; cross-instance push is disabled and SSE will recheck the database.');
      globalForEvents.__orderNoDirectUrlWarning = true;
    }
    return null;
  }
  if (!globalForEvents.__orderNotificationPool) {
    globalForEvents.__orderNotificationPool = new Pool({
      connectionString,
      max: 2,
      connectionTimeoutMillis: 5_000,
      application_name: 'sydeco-order-events',
    });
    globalForEvents.__orderNotificationPool.on('error', (error) => {
      console.error('[order-events] PostgreSQL notification pool error:', error);
    });
  }
  return globalForEvents.__orderNotificationPool;
}

function clearSubscriberState(client?: Client) {
  if (!client || globalForEvents.__orderNotificationClient === client) {
    globalForEvents.__orderNotificationClient = undefined;
    globalForEvents.__orderSubscriberPromise = undefined;
  }
}

/** Publishes locally immediately and broadcasts through PostgreSQL if enabled. */
export async function publishOrderUpdate(orderId: string, status: string): Promise<void> {
  publishLocally(orderId, status);
  const pool = notificationPool();
  if (!pool) return;
  try {
    await pool.query('SELECT pg_notify($1, $2)', [
      CHANNEL,
      JSON.stringify({ orderId, status, instanceId: INSTANCE_ID } satisfies OrderUpdateMessage),
    ]);
  } catch (error) {
    console.error('[order-events] cross-instance publish failed; SSE database recheck remains active:', error);
  }
}

/** Start one PostgreSQL listener connection per server process, not per SSE client. */
export async function startOrderSubscriber(): Promise<void> {
  if (globalForEvents.__orderSubscriberPromise) return globalForEvents.__orderSubscriberPromise;
  const connectionString = process.env.DIRECT_URL;
  if (!connectionString) {
    notificationPool();
    return;
  }

  globalForEvents.__orderSubscriberPromise = (async () => {
    const client = new Client({ connectionString, connectionTimeoutMillis: 5_000, application_name: 'sydeco-order-subscriber' });
    globalForEvents.__orderNotificationClient = client;
    client.on('notification', (message) => {
      if (message.channel !== CHANNEL || !message.payload) return;
      try {
        const update = JSON.parse(message.payload) as OrderUpdateMessage;
        if (update.instanceId === INSTANCE_ID) return;
        publishLocally(update.orderId, update.status);
      } catch (error) {
        console.error('[order-events] invalid PostgreSQL notification payload:', error);
      }
    });
    client.on('error', (error) => {
      console.error('[order-events] PostgreSQL subscriber error:', error);
      clearSubscriberState(client);
      void client.end().catch(() => undefined);
    });
    client.on('end', () => {
      clearSubscriberState(client);
    });
    try {
      await client.connect();
      await client.query(`LISTEN ${CHANNEL}`);
      console.info('[order-events] PostgreSQL cross-instance subscriber is listening.');
    } catch (error) {
      console.error('[order-events] PostgreSQL subscriber failed; SSE database recheck remains active:', error);
      clearSubscriberState(client);
      await client.end().catch(() => undefined);
    }
  })();
  return globalForEvents.__orderSubscriberPromise;
}

/** Subscribe to updates in this process; PostgreSQL listener connects on demand and fans out to subscribers. */
export function subscribeOrder(orderId: string, listener: OrderListener): () => void {
  if (process.env.DIRECT_URL && process.env.NODE_ENV !== 'test') {
    void startOrderSubscriber();
  }
  let set = bus.listeners.get(orderId);
  if (!set) {
    set = new Set();
    bus.listeners.set(orderId, set);
  }
  set.add(listener);

  return () => {
    const current = bus.listeners.get(orderId);
    current?.delete(listener);
    if (current?.size === 0) bus.listeners.delete(orderId);
  };
}

/** Close active LISTEN sessions and the publisher pool during process shutdown. */
export async function closeOrderEventConnections(): Promise<void> {
  const subscriber = globalForEvents.__orderNotificationClient;
  globalForEvents.__orderNotificationClient = undefined;
  globalForEvents.__orderSubscriberPromise = undefined;
  if (subscriber) await subscriber.end();
  const pool = globalForEvents.__orderNotificationPool;
  globalForEvents.__orderNotificationPool = undefined;
  if (pool) await pool.end();
}
