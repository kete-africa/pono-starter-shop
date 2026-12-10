import { createServerFn } from '@tanstack/react-start';
import { db } from '@/platform/db';
import { signed, startCheckout, verifyPayment } from '@/platform/moneroo';
import { cleanCheckout, priceOrder, readyToOrder, settles, type CheckoutInput } from './domain';

type CheckoutAnswer =
  | { ok: true; url: string; orderId: string }
  | { ok: false; reason: 'invalid' | 'noPayment' | 'failed' };

/**
 * The order is priced by the server from the database, never by the browser, then paid through the
 * provider's hosted checkout. It is paid only when the webhook says so (handlePaymentEvent).
 */
export const checkout = createServerFn({ method: 'POST' })
  .validator((input: CheckoutInput) => cleanCheckout(input))
  .handler(async ({ data }): Promise<CheckoutAnswer> => {
    const pool = db();
    const key = process.env.MONEROO_SECRET_KEY;
    if (!readyToOrder(data)) return { ok: false, reason: 'invalid' };
    if (!pool || !key) return { ok: false, reason: 'noPayment' };

    const { rows: products } = await pool.query<{ id: number; price: number; currency: string }>(
      'SELECT id, price, currency FROM products WHERE active AND id = ANY($1)',
      [data.lines.map((l) => l.productId)],
    );
    const priced = priceOrder(data.lines, products);
    if (!priced) return { ok: false, reason: 'invalid' };

    const client = await pool.connect();
    let orderId: string;
    try {
      await client.query('BEGIN');
      const order = await client.query<{ id: string }>(
        'INSERT INTO orders (total, currency, customer_name, customer_email, customer_phone) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [priced.total, priced.currency, data.name, data.email, data.phone || null],
      );
      orderId = order.rows[0]!.id;
      for (const l of priced.lines)
        await client.query(
          'INSERT INTO order_lines (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)',
          [orderId, l.productId, l.quantity, l.unit],
        );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const [first, ...rest] = data.name.split(/\s+/);
    const base = (process.env.PUBLIC_URL ?? process.env.URL ?? '').replace(/\/$/, '');
    const url = await startCheckout(key, {
      amount: priced.total,
      currency: priced.currency,
      description: `Commande ${orderId.slice(0, 8)}`,
      returnUrl: `${base}/commande/${orderId}`,
      customer: {
        email: data.email,
        first_name: first ?? data.name,
        last_name: rest.join(' ') || (first ?? data.name),
        ...(data.phone ? { phone: data.phone } : {}),
      },
      order: orderId,
    });
    return url ? { ok: true, url, orderId } : { ok: false, reason: 'failed' };
  });

export const orderStatus = createServerFn({ method: 'GET' })
  .validator((id: string) => String(id))
  .handler(async ({ data: id }) => {
    const pool = db();
    if (!pool || !/^[0-9a-f-]{36}$/.test(id)) return null;
    const { rows } = await pool.query<{ status: string; total: number; currency: string }>(
      'SELECT status, total, currency FROM orders WHERE id = $1',
      [id],
    );
    return rows[0] ?? null;
  });

/** A payment event: signed, the payment read again at the provider, the order paid once only. */
export async function handlePaymentEvent(raw: string, signature: string | null): Promise<number> {
  const secret = process.env.MONEROO_WEBHOOK_SECRET;
  const key = process.env.MONEROO_SECRET_KEY;
  const pool = db();
  if (!secret || !key || !pool) return 503;
  if (!signed(raw, signature, secret)) return 400;
  const event = JSON.parse(raw) as { event?: string; data?: { id?: string } };
  if (event.event !== 'payment.success' || !event.data?.id) return 204;
  const p = await verifyPayment(key, event.data.id);
  if (!p) return 502;
  if (p.status !== 'success' || !p.order) return 204;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const due = await client.query<{ total: number; currency: string }>(
      'SELECT total, currency FROM orders WHERE id = $1 FOR UPDATE',
      [p.order],
    );
    if (settles(due.rows[0], p)) {
      const inserted = await client.query(
        'INSERT INTO payments (provider_id, order_id, amount, currency) VALUES ($1, $2, $3, $4) ON CONFLICT (provider_id) DO NOTHING',
        [p.id, p.order, p.amount, p.currency],
      );
      if (inserted.rowCount)
        await client.query("UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'pending'", [p.order]);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return 204;
}
