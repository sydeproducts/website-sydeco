import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { publishOrderUpdate, subscribeOrder } from '@/lib/order-events';

describe('order event bus', () => {
  beforeEach(() => {
    // Each test uses a unique order key so no process-wide listener leaks across cases.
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
});
