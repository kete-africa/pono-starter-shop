/** The rules of an order, pure: no network, no database, no provider. */

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface CheckoutInput {
  lines: { productId: number; quantity: number }[];
  name: string;
  email: string;
  phone: string;
}

/** What the browser sent, cleaned: at most 50 lines, 1 to 99 of each. */
export function cleanCheckout(input: CheckoutInput): CheckoutInput {
  return {
    lines: (Array.isArray(input.lines) ? input.lines : [])
      .slice(0, 50)
      .map((l) => ({ productId: Math.trunc(Number(l.productId)), quantity: Math.trunc(Number(l.quantity)) }))
      .filter((l) => l.productId > 0 && l.quantity >= 1 && l.quantity <= 99),
    name: String(input.name ?? '').trim().slice(0, 120),
    email: String(input.email ?? '').trim().slice(0, 200),
    phone: String(input.phone ?? '').trim().slice(0, 30),
  };
}

export const readyToOrder = (c: CheckoutInput) => c.lines.length > 0 && Boolean(c.name) && EMAIL.test(c.email);

/**
 * The order priced from the products as the database knows them, never from the browser. One
 * currency per order; null when nothing can be priced.
 */
export function priceOrder(
  lines: CheckoutInput['lines'],
  products: { id: number; price: number; currency: string }[],
): { lines: (CheckoutInput['lines'][number] & { unit: number })[]; total: number; currency: string } | null {
  const priced = lines.flatMap((l) => {
    const p = products.find((x) => x.id === l.productId);
    return p ? [{ ...l, unit: p.price, currency: p.currency }] : [];
  });
  const currencies = new Set(priced.map((l) => l.currency));
  if (!priced.length || currencies.size !== 1) return null;
  return {
    lines: priced.map(({ currency: _c, ...l }) => l),
    total: priced.reduce((sum, l) => sum + l.unit * l.quantity, 0),
    currency: priced[0]!.currency,
  };
}

/** A verified payment settles the order only when it covers it, in its currency. */
export const settles = (
  order: { total: number; currency: string } | undefined,
  payment: { amount: number; currency: string },
) => Boolean(order && order.currency === payment.currency && payment.amount >= order.total);
