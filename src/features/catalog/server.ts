import { createServerFn } from '@tanstack/react-start';
import { db } from '@/platform/db';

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
