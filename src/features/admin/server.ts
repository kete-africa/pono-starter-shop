import { createServerFn } from '@tanstack/react-start';
import { db } from '@/platform/db';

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
