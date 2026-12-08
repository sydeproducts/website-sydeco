import { bundles } from '@/data/commerce-plans';

export interface PricedLine {
  productSlug: string;
  planCode?: string;
  lineAmount: number;
}

export interface LinePrice {
  amount: number;
  /** Set when a package replaced this line's list price. */
  bundleCode?: string;
}

/**
 * Applies package pricing to a set of lines and returns what each line is
 * charged, in the same order.
 *
 * A package matches when the lines cover every slot, each slot with a distinct
 * line. The package price is then split across the matched lines in proportion
 * to their list prices, so the lines still add up to the amount charged and no
 * line is discounted to zero. The remainder of the integer division goes to the
 * last matched line, which keeps the total exact.
 *
 * This is the only place package pricing is decided: the cart renders it and
 * the checkout route charges it, so the two cannot disagree.
 */
export function priceLines(lines: PricedLine[]): LinePrice[] {
  const prices: LinePrice[] = lines.map((line) => ({ amount: line.lineAmount }));

  for (const bundle of bundles) {
    const matched: number[] = [];
    for (const slot of bundle.slots) {
      const index = lines.findIndex(
        (line, position) =>
          !matched.includes(position) &&
          !prices[position].bundleCode &&
          slot.productSlugs.includes(line.productSlug) &&
          (!slot.planCodes || (line.planCode != null && slot.planCodes.includes(line.planCode)))
      );
      if (index === -1) break;
      matched.push(index);
    }
    if (matched.length !== bundle.slots.length) continue;

    const listTotal = matched.reduce((sum, index) => sum + prices[index].amount, 0);
    if (listTotal <= bundle.priceIdr) continue;

    let allocated = 0;
    matched.forEach((index, position) => {
      const amount =
        position === matched.length - 1
          ? bundle.priceIdr - allocated
          : Math.floor((prices[index].amount * bundle.priceIdr) / listTotal);
      allocated += amount;
      prices[index] = { amount, bundleCode: bundle.code };
    });
  }

  return prices;
}
