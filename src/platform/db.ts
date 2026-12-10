import pg from 'pg';

let pool: pg.Pool | null = null;

/** The database, when DATABASE_URL is set; null otherwise (the pages say so). */
export function db(): pg.Pool | null {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return pool;
}
