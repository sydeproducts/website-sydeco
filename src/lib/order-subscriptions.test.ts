import { describe, expect, it } from 'vitest';
import { orderSubscriptionIds } from '@/lib/order-subscriptions';

describe('orderSubscriptionIds', () => {
  it('returns the legacy order-level subscription', () => {
    expect(orderSubscriptionIds({ subscriptionId: 'sub-legacy', items: [] })).toEqual(['sub-legacy']);
  });

  it('returns every per-line subscription', () => {
    expect(orderSubscriptionIds({
      subscriptionId: null,
      items: [{ subscriptionId: 'sub-a' }, { subscriptionId: 'sub-b' }],
    })).toEqual(['sub-a', 'sub-b']);
  });

  it('unions the legacy and per-line subscriptions without duplicates', () => {
    expect(orderSubscriptionIds({
      subscriptionId: 'sub-a',
      items: [{ subscriptionId: 'sub-a' }, { subscriptionId: 'sub-b' }, { subscriptionId: null }],
    })).toEqual(['sub-a', 'sub-b']);
  });

  it('returns nothing when the order has no subscription', () => {
    expect(orderSubscriptionIds({ subscriptionId: null, items: [{ subscriptionId: null }] })).toEqual([]);
  });
});