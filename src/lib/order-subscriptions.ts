/**
 * An order owns subscriptions in two shapes: the legacy order-level
 * `subscriptionId`, and one per cart line. Cancelling or expiring an order has
 * to reach all of them, so the union lives here instead of being rebuilt at
 * every call site.
 *
 * Callers must load `items.subscriptionId` alongside the order.
 */
export function orderSubscriptionIds(order: {
  subscriptionId: string | null;
  items: { subscriptionId: string | null }[];
}): string[] {
  const ids = new Set<string>();
  if (order.subscriptionId) ids.add(order.subscriptionId);
  for (const item of order.items) {
    if (item.subscriptionId) ids.add(item.subscriptionId);
  }
  return [...ids];
}
