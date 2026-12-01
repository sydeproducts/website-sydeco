/**
 * One order can be read in two shapes: a cart order carries `OrderItem` rows,
 * a legacy order only carries the product/plan columns on `Order` itself.
 * Every reader normalises through here so the fallback lives in one place.
 */

interface OrderItemLike {
  productNameSnapshot: string;
  planNameSnapshot: string;
  quantity: number;
}

interface PricedOrderItem extends OrderItemLike {
  lineAmount: number;
}

interface OrderLike {
  items: OrderItemLike[];
  product: { name: string };
  planNameSnapshot: string | null;
}

interface PricedOrder extends OrderLike {
  items: PricedOrderItem[];
  amount: number;
}

export interface OrderLine {
  productName: string;
  planName: string;
  quantity: number;
  lineAmount: number;
}

/** Priced lines for a summary table. */
export function orderLines(order: PricedOrder): OrderLine[] {
  if (order.items.length > 0) {
    return order.items.map((item) => ({
      productName: item.productNameSnapshot,
      planName: item.planNameSnapshot,
      quantity: item.quantity,
      lineAmount: item.lineAmount,
    }));
  }
  return [{
    productName: order.product.name,
    planName: order.planNameSnapshot ?? '',
    quantity: 1,
    lineAmount: order.amount,
  }];
}

/** `Archangel — Monthly ×2, RitAPI — Monthly` for one-line summaries. */
export function orderLineSummary(order: OrderLike): string {
  const lines: OrderItemLike[] = order.items.length > 0
    ? order.items
    : [{
        productNameSnapshot: order.product.name,
        planNameSnapshot: order.planNameSnapshot ?? '',
        quantity: 1,
      }];

  return lines
    .map((line) => {
      const label = line.planNameSnapshot
        ? `${line.productNameSnapshot} — ${line.planNameSnapshot}`
        : line.productNameSnapshot;
      return line.quantity > 1 ? `${label} ×${line.quantity}` : label;
    })
    .join(', ');
}
