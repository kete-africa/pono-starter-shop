import { createServerFn } from '@tanstack/react-start';
import { db } from './db';

export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  image: string | null;
}

export const listProducts = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Product[] | null> => {
    const pool = db();
    if (!pool) return null;
    const { rows } = await pool.query<Product>(
      'SELECT id, slug, name, description, price, currency, image FROM products WHERE active ORDER BY id',
    );
    return rows;
  },
);

interface CheckoutInput {
  lines: { productId: number; quantity: number }[];
  name: string;
  email: string;
  phone: string;
}

type CheckoutAnswer =
  | { ok: true; url: string; orderId: string }
  | { ok: false; reason: 'invalid' | 'noPayment' | 'failed' };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * The order is priced by the server from the database, never by the browser, then paid through
 * Moneroo's hosted checkout. It is paid only when the webhook says so (see routes/api.moneroo.ts).
 */
export const checkout = createServerFn({ method: 'POST' })
  .validator((input: CheckoutInput) => ({
    lines: (Array.isArray(input.lines) ? input.lines : [])
      .slice(0, 50)
      .map((l) => ({ productId: Math.trunc(Number(l.productId)), quantity: Math.trunc(Number(l.quantity)) }))
      .filter((l) => l.productId > 0 && l.quantity >= 1 && l.quantity <= 99),
    name: String(input.name ?? '').trim().slice(0, 120),
    email: String(input.email ?? '').trim().slice(0, 200),
    phone: String(input.phone ?? '').trim().slice(0, 30),
  }))
  .handler(async ({ data }): Promise<CheckoutAnswer> => {
    const pool = db();
    const key = process.env.MONEROO_SECRET_KEY;
    if (!data.lines.length || !data.name || !EMAIL.test(data.email)) return { ok: false, reason: 'invalid' };
    if (!pool || !key) return { ok: false, reason: 'noPayment' };

    const ids = data.lines.map((l) => l.productId);
    const { rows: products } = await pool.query<{ id: number; price: number; currency: string; name: string }>(
      'SELECT id, price, currency, name FROM products WHERE active AND id = ANY($1)',
      [ids],
    );
    const lines = data.lines.flatMap((l) => {
      const p = products.find((x) => x.id === l.productId);
      return p ? [{ ...l, unit: p.price, currency: p.currency }] : [];
    });
    const currencies = new Set(lines.map((l) => l.currency));
    if (!lines.length || currencies.size !== 1) return { ok: false, reason: 'invalid' };
    const currency = lines[0]!.currency;
    const total = lines.reduce((sum, l) => sum + l.unit * l.quantity, 0);

    const client = await pool.connect();
    let orderId: string;
    try {
      await client.query('BEGIN');
      const order = await client.query<{ id: string }>(
        'INSERT INTO orders (total, currency, customer_name, customer_email, customer_phone) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [total, currency, data.name, data.email, data.phone || null],
      );
      orderId = order.rows[0]!.id;
      for (const l of lines)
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
    const res = await fetch('https://api.moneroo.io/v1/payments/initialize', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        amount: total,
        currency,
        description: `Commande ${orderId.slice(0, 8)}`,
        return_url: `${base}/commande/${orderId}`,
        customer: { email: data.email, first_name: first, last_name: rest.join(' ') || first, ...(data.phone ? { phone: data.phone } : {}) },
        metadata: { order: orderId },
      }),
    });
    if (!res.ok) return { ok: false, reason: 'failed' };
    const url = ((await res.json()) as { data?: { checkout_url?: string } }).data?.checkout_url;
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

export const adminOrders = createServerFn({ method: 'POST' })
  .validator((password: string) => String(password))
  .handler(async ({ data: password }) => {
    const expected = process.env.ADMIN_PASSWORD;
    const pool = db();
    if (!expected || password !== expected || !pool) return null;
    const { rows } = await pool.query<{
      id: string;
      created_at: string;
      customer_name: string;
      total: number;
      currency: string;
      status: string;
    }>('SELECT id, created_at, customer_name, total, currency, status FROM orders ORDER BY created_at DESC LIMIT 200');
    return rows.map((r) => ({ ...r, created_at: new Date(r.created_at).toISOString() }));
  });
