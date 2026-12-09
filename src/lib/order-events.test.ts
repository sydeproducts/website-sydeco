import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));

const pgMocks = vi.hoisted(() => {
  type Handler = (...args: unknown[]) => void;
  class SimpleEmitter {
    private listeners = new Map<string, Set<Handler>>();
    on(event: string, handler: Handler) {
      let set = this.listeners.get(event);
      if (!set) {
        set = new Set();
        this.listeners.set(event, set);
      }
      set.add(handler);
      return this;
    }
    emit(event: string, ...args: unknown[]) {
      for (const handler of this.listeners.get(event) ?? []) {
        handler(...args);
      }
      return true;
    }
  }

  const clients: Array<SimpleEmitter & { connect: ReturnType<typeof vi.fn>; query: ReturnType<typeof vi.fn>; end: ReturnType<typeof vi.fn> }> = [];
  const pools: Array<{ query: ReturnType<typeof vi.fn>; on: ReturnType<typeof vi.fn>; end: ReturnType<typeof vi.fn> }> = [];
  let nextConnectError: Error | null = null;

  class MockClient extends SimpleEmitter {
    connect = vi.fn(async () => {
      if (nextConnectError) {
        const err = nextConnectError;
        nextConnectError = null;
        throw err;
      }
    });
    query = vi.fn(async () => ({ rows: [] }));
    end = vi.fn(async () => undefined);
    constructor() {
      super();
      clients.push(this);
    }
  }

  class MockPool {
    query = vi.fn(async () => ({ rows: [] }));
    on = vi.fn();
    end = vi.fn(async () => undefined);
    constructor() {
      pools.push(this);
    }
  }

  return {
    clients,
    pools,
    setNextConnectError(err: Error | null) {
      nextConnectError = err;
    },
    MockClient,
    MockPool,
  };
});

vi.mock('pg', () => ({
  Client: pgMocks.MockClient,
  Pool: pgMocks.MockPool,
}));

import {
  closeOrderEventConnections,
  publishOrderUpdate,
  startOrderSubscriber,
  subscribeOrder,
} from '@/lib/order-events';

const originalDirectUrl = process.env.DIRECT_URL;

describe('order event bus', () => {
  beforeEach(() => {
    // Each test uses a unique order key so no process-wide listener leaks across cases.
    pgMocks.clients.length = 0;
    pgMocks.pools.length = 0;
    pgMocks.setNextConnectError(null);
  });

  afterEach(async () => {
    await closeOrderEventConnections();
    if (originalDirectUrl === undefined) {
      delete process.env.DIRECT_URL;
    } else {
      process.env.DIRECT_URL = originalDirectUrl;
    }
  });

  it('publishes the status to a subscriber', async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeOrder('test-publish', listener);
    await publishOrderUpdate('test-publish', 'PAID');
    unsubscribe();
    expect(listener).toHaveBeenCalledWith('PAID');
  });

  it('publishes to every listener for the same order', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const stopFirst = subscribeOrder('test-multiple', first);
    const stopSecond = subscribeOrder('test-multiple', second);
    await publishOrderUpdate('test-multiple', 'EXPIRED');
    stopFirst(); stopSecond();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it('does not notify a different order', async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeOrder('test-other-a', listener);
    await publishOrderUpdate('test-other-b', 'FAILED');
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });

  it('does not notify after unsubscribe', async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeOrder('test-unsubscribe', listener);
    unsubscribe();
    await publishOrderUpdate('test-unsubscribe', 'PAID');
    expect(listener).not.toHaveBeenCalled();
  });

  it('continues to notify after another listener throws', async () => {
    const healthy = vi.fn();
    const stopThrowing = subscribeOrder('test-throw', () => { throw new Error('listener error'); });
    const stopHealthy = subscribeOrder('test-throw', healthy);
    await publishOrderUpdate('test-throw', 'PAID');
    stopThrowing(); stopHealthy();
    expect(healthy).toHaveBeenCalledWith('PAID');
  });

  it('ignores self-originated pg_notify echoes and delivers cross-instance notifications', async () => {
    process.env.DIRECT_URL = 'postgres://user:pass@localhost:5432/db';
    await startOrderSubscriber();
    const client = pgMocks.clients[0];
    expect(client.query).toHaveBeenCalledWith('LISTEN sydeco_order_updates');

    const listener = vi.fn();
    const unsubscribe = subscribeOrder('test-pg-echo', listener);

    await publishOrderUpdate('test-pg-echo', 'PAID');
    expect(listener).toHaveBeenCalledTimes(1);

    const pool = pgMocks.pools[0];
    const payload = pool.query.mock.calls[0][1][1] as string;
    const parsed = JSON.parse(payload) as { orderId: string; status: string; instanceId?: string };
    expect(parsed.instanceId).toBeTruthy();

    // Echo of our own notification must be ignored
    client.emit('notification', { channel: 'sydeco_order_updates', payload });
    expect(listener).toHaveBeenCalledTimes(1);

    // Notification from another process must be delivered
    client.emit('notification', {
      channel: 'sydeco_order_updates',
      payload: JSON.stringify({ orderId: 'test-pg-echo', status: 'EXPIRED', instanceId: 'other-instance' }),
    });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith('EXPIRED');

    unsubscribe();
  });

  it('clears cached subscriber state on connect failure, error, and end so it can reconnect', async () => {
    process.env.DIRECT_URL = 'postgres://user:pass@localhost:5432/db';

    pgMocks.setNextConnectError(new Error('connect failed'));
    await startOrderSubscriber();
    expect(pgMocks.clients).toHaveLength(1);

    // Connect failure cleared the promise so a retry creates a new Client
    await startOrderSubscriber();
    expect(pgMocks.clients).toHaveLength(2);
    expect(pgMocks.clients[1].connect).toHaveBeenCalledTimes(1);

    // Emitting error clears state and allows reconnect
    pgMocks.clients[1].emit('error', new Error('socket lost'));
    await startOrderSubscriber();
    expect(pgMocks.clients).toHaveLength(3);

    // Emitting end clears state and allows reconnect
    pgMocks.clients[2].emit('end');
    await startOrderSubscriber();
    expect(pgMocks.clients).toHaveLength(4);
  });
});
