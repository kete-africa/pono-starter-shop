// Applies migrations/*.sql in order, once each, in a transaction per file.
import { readdirSync, readFileSync } from 'node:fs';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set.');
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())');
const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
for (const file of readdirSync('migrations').filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(file)) continue;
  await client.query('BEGIN');
  try {
    await client.query(readFileSync(`migrations/${file}`, 'utf8'));
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    await client.query('COMMIT');
    console.log('applied', file);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}
await client.end();
