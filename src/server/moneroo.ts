import { createHmac, timingSafeEqual } from 'node:crypto';
import { db } from './db';

/** `X-Moneroo-Signature`: HMAC-SHA256 of the raw body with the webhook secret, in hex. */
export function signed(raw: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'));
  const given = Buffer.from(header.trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** A Moneroo event: signed, the payment read again at Moneroo, the order paid once only. */
export async function handleMonerooEvent(raw: string, signature: string | null): Promise<number> {
  const secret = process.env.MONEROO_WEBHOOK_SECRET;
  const key = process.env.MONEROO_SECRET_KEY;
  const pool = db();
  if (!secret || !key || !pool) return 503;
  if (!signed(raw, signature, secret)) return 400;
  const event = JSON.parse(raw) as { event?: string; data?: { id?: string } };
  if (event.event !== 'payment.success' || !event.data?.id) return 204;

  const res = await fetch(`https://api.moneroo.io/v1/payments/${encodeURIComponent(event.data.id)}/verify`, {
    headers: { authorization: `Bearer ${key}`, accept: 'application/json' },
  });
  if (!res.ok) return 502;
  const p = ((await res.json()) as { data: { id: string; status: string; amount: number; currency: string | { code: string }; metadata?: { order?: string } } }).data;
  const currency = typeof p.currency === 'string' ? p.currency : p.currency.code;
  const order = p.metadata?.order;
  if (p.status !== 'success' || !order) return 204;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const due = await client.query<{ total: number; currency: string }>(
      'SELECT total, currency FROM orders WHERE id = $1 FOR UPDATE',
      [order],
    );
    const o = due.rows[0];
    if (o && o.currency === currency && p.amount >= o.total) {
      const inserted = await client.query(
        'INSERT INTO payments (provider_id, order_id, amount, currency) VALUES ($1, $2, $3, $4) ON CONFLICT (provider_id) DO NOTHING',
        [p.id, order, p.amount, currency],
      );
      if (inserted.rowCount) await client.query("UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'pending'", [order]);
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
