import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

let cachedDb: PostgresJsDatabase<typeof schema> | null = null;

export function isDrizzleConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Lazy server-only Drizzle ORM client over PostgreSQL.
 * Uses `prepare: false` for seamless compatibility with Supabase PgBouncer Transaction Pooler (port 6543).
 */
export function getDrizzleDb(): PostgresJsDatabase<typeof schema> | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (cachedDb) return cachedDb;

  const queryClient = postgres(url, {
    prepare: false,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  cachedDb = drizzle(queryClient, { schema });
  return cachedDb;
}

export { schema };
